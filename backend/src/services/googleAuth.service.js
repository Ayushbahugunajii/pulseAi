import crypto from "crypto";
import jwt from "jsonwebtoken";

let cachedKeys = null;
let cacheExpiresAt = 0;

async function getGooglePublicKeys() {
  if (cachedKeys && Date.now() < cacheExpiresAt) {
    return cachedKeys;
  }
  const res = await fetch("https://www.googleapis.com/oauth2/v3/certs");
  if (!res.ok) {
    throw new Error("Could not fetch Google OAuth certificates");
  }
  const data = await res.json();
  const keysByKid = {};
  for (const jwk of data.keys || []) {
    if (jwk.kid) {
      keysByKid[jwk.kid] = crypto.createPublicKey({ key: jwk, format: "jwk" });
    }
  }
  cachedKeys = keysByKid;
  cacheExpiresAt = Date.now() + 3600 * 1000;
  return cachedKeys;
}

export const GoogleAuthService = {
  /**
   * Cryptographically verifies a Google ID token (GIS credential JWT)
   * using Google's official JWKS public keys, audience check, issuer check, and email_verified flag.
   */
  async verifyIdToken(idToken) {
    const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
    if (!clientId) {
      const err = new Error(
        "Google Sign-In is not configured on the server (missing GOOGLE_CLIENT_ID)."
      );
      err.status = 503;
      throw err;
    }

    if (!idToken || typeof idToken !== "string") {
      const err = new Error("A valid Google authentication token is required.");
      err.status = 401;
      throw err;
    }

    const decodedComplete = jwt.decode(idToken, { complete: true });
    const kid = decodedComplete?.header?.kid;
    if (!kid) {
      const err = new Error("Invalid Google token header.");
      err.status = 401;
      throw err;
    }

    let keys = await getGooglePublicKeys();
    let publicKey = keys[kid];
    if (!publicKey) {
      // Force cache refresh on key rotation
      cachedKeys = null;
      keys = await getGooglePublicKeys();
      publicKey = keys[kid];
    }
    if (!publicKey) {
      const err = new Error("Unrecognized Google signing key.");
      err.status = 401;
      throw err;
    }

    const payload = jwt.verify(idToken, publicKey, {
      algorithms: ["RS256"],
      audience: clientId,
      issuer: ["accounts.google.com", "https://accounts.google.com"],
    });

    if (!payload.email || !payload.email_verified) {
      const err = new Error("Google account email is not verified.");
      err.status = 403;
      throw err;
    }

    return {
      googleId: payload.sub,
      email: payload.email.toLowerCase(),
      name: payload.name || payload.email.split("@")[0],
      avatarUrl: payload.picture || null,
      emailVerified: Boolean(payload.email_verified),
    };
  },

  /**
   * Verifies a Google OAuth2 access token via Google's tokeninfo + userinfo endpoints.
   */
  async verifyAccessToken(accessToken) {
    const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
    if (!clientId) {
      const err = new Error(
        "Google Sign-In is not configured on the server (missing GOOGLE_CLIENT_ID)."
      );
      err.status = 503;
      throw err;
    }

    if (!accessToken || typeof accessToken !== "string") {
      const err = new Error("A valid Google access token is required.");
      err.status = 401;
      throw err;
    }

    const infoRes = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?access_token=${encodeURIComponent(accessToken)}`
    );
    if (!infoRes.ok) {
      const err = new Error("Google access token verification failed.");
      err.status = 401;
      throw err;
    }
    const info = await infoRes.json();
    const tokenAud = info.aud || info.issued_to;
    if (tokenAud !== clientId && info.azp !== clientId) {
      const err = new Error("Google token audience mismatch.");
      err.status = 401;
      throw err;
    }
    if (info.email_verified === "false" || info.email_verified === false) {
      const err = new Error("Google account email is not verified.");
      err.status = 403;
      throw err;
    }

    const profileRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!profileRes.ok) {
      const err = new Error("Could not load verified Google profile.");
      err.status = 401;
      throw err;
    }
    const profile = await profileRes.json();
    if (!profile.email || !profile.email_verified) {
      const err = new Error("Verified Gmail/Google account required.");
      err.status = 403;
      throw err;
    }

    return {
      googleId: profile.sub,
      email: profile.email.toLowerCase(),
      name: profile.name || profile.email.split("@")[0],
      avatarUrl: profile.picture || null,
      emailVerified: true,
    };
  },

  createPendingDobToken(profile) {
    return jwt.sign(
      {
        purpose: "google_signup_dob",
        googleId: profile.googleId,
        email: profile.email,
        name: profile.name,
        avatarUrl: profile.avatarUrl,
      },
      process.env.JWT_SECRET,
      { expiresIn: "15m" }
    );
  },

  verifyPendingDobToken(token) {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded?.purpose !== "google_signup_dob" || !decoded.email || !decoded.googleId) {
      const err = new Error("Invalid or expired Google verification session.");
      err.status = 401;
      throw err;
    }
    return decoded;
  },
};
