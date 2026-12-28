 //import dns from "node:dns/promises"; 

const EMAIL_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

const BLOCKED_TLDS = new Set([
  "test",
  "example",
  "invalid",
  "localhost",
  "local",
  "lan",
  "internal",
  "home",
  "arpa",
]);

const DUMMY_AND_DISPOSABLE_DOMAINS = new Set([
  "example.com",
  "example.org",
  "example.net",
  "test.com",
  "test.org",
  "test.net",
  "fake.com",
  "fakeinbox.com",
  "dummy.com",
  "dummymail.com",
  "sample.com",
  "demo.com",
  "placeholder.com",
  "invalid.com",
  "noemail.com",
  "noreply.com",
  "no-reply.com",
  "localhost.com",
  "abc.com",
  "xyz.com",
  "123.com",
  "mailinator.com",
  "mailinator.net",
  "mailinator.org",
  "guerrillamail.com",
  "guerrillamail.org",
  "guerrillamail.net",
  "guerrillamail.biz",
  "sharklasers.com",
  "grr.la",
  "tempmail.com",
  "temp-mail.org",
  "temp-mail.io",
  "tempmailo.com",
  "10minutemail.com",
  "10minutemail.net",
  "10minutemail.org",
  "yopmail.com",
  "yopmail.fr",
  "yopmail.net",
  "trashmail.com",
  "trashmail.net",
  "trashmail.org",
  "throwawaymail.com",
  "dispostable.com",
  "getnada.com",
  "nada.email",
  "mohmal.com",
  "maildrop.cc",
  "mintemail.com",
  "mytemp.email",
  "emailondeck.com",
  "tempail.com",
  "burnermail.io",
  "inboxkitten.com",
  "harakirimail.com",
  "fake-mail.net",
  "mailnesia.com",
  "spamgourmet.com",
]);

const DOMAIN_TYPOS = {
  "gmial.com": "gmail.com",
  "gmai.com": "gmail.com",
  "gamil.com": "gmail.com",
  "gnail.com": "gmail.com",
  "gmail.con": "gmail.com",
  "gmail.co": "gmail.com",
  "gmail.cm": "gmail.com",
  "yaho.com": "yahoo.com",
  "yahooo.com": "yahoo.com",
  "yahoo.con": "yahoo.com",
  "hotnail.com": "hotmail.com",
  "hotmal.com": "hotmail.com",
  "hotmail.con": "hotmail.com",
  "outlok.com": "outlook.com",
  "outllok.com": "outlook.com",
  "outlook.con": "outlook.com",
};

const DUMMY_LOCAL_PARTS = new Set([
  "test",
  "testing",
  "fake",
  "dummy",
  "sample",
  "asdf",
  "qwerty",
  "abc",
  "xyz",
  "nobody",
  "noone",
  "nonexistent",
  "temp",
]);

function withTimeout(promise, ms) {
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      const err = new Error("DNS lookup timed out");
      err.code = "ETIMEOUT";
      setTimeout(() => reject(err), ms);
    }),
  ]);
}

export const EmailVerifyService = {
  async verifyDeliverableEmail(rawEmail) {
    const email = String(rawEmail || "").trim().toLowerCase();

    if (!email || email.length > 254 || !EMAIL_REGEX.test(email)) {
      const err = new Error("Please enter a valid email address.");
      err.status = 400;
      throw err;
    }

    const [localPart, domain] = email.split("@");
    if (!localPart || !domain || localPart.includes("..") || domain.includes("..")) {
      const err = new Error("Please enter a valid email address.");
      err.status = 400;
      throw err;
    }

    const labels = domain.split(".");
    const tld = labels[labels.length - 1];
    if (!tld || tld.length < 2 || /^\d+$/.test(tld) || BLOCKED_TLDS.has(tld)) {
      const err = new Error(
        "Dummy or reserved email domains are not allowed. Please use a real email address."
      );
      err.status = 400;
      throw err;
    }

    if (DOMAIN_TYPOS[domain]) {
      const err = new Error(
        `Invalid email domain "${domain}". Did you mean "@${DOMAIN_TYPOS[domain]}"?`
      );
      err.status = 400;
      throw err;
    }

    if (DUMMY_AND_DISPOSABLE_DOMAINS.has(domain)) {
      const err = new Error(
        "Disposable or dummy email addresses are not allowed. Please use a real email address."
      );
      err.status = 400;
      throw err;
    }

    if (DUMMY_LOCAL_PARTS.has(localPart) && labels[0].length <= 4) {
      const err = new Error(
        "Dummy or test email addresses are not allowed. Please enter your real email address."
      );
      err.status = 400;
      throw err;
    }

    try {
      const mxRecords = await withTimeout(dns.resolveMx(domain), 4000);
      const hasValidMx =
        Array.isArray(mxRecords) &&
        mxRecords.some((mx) => mx?.exchange && mx.exchange.trim() !== ".");

      if (!hasValidMx) {
        const err = new Error(
          `The email domain "${domain}" cannot receive emails. Please use a real email address.`
        );
        err.status = 400;
        throw err;
      }
    } catch (dnsErr) {
      if (dnsErr.status === 400) throw dnsErr;

      const invalidCodes = new Set([
        "ENOTFOUND",
        "ENODATA",
        "ESERVFAIL",
        "ENOTIMP",
        "EREFUSED",
        "EBADNAME",
      ]);

      if (invalidCodes.has(dnsErr.code)) {
        const err = new Error(
          `The email domain "${domain}" does not exist or has no mail server. Please use a real email address.`
        );
        err.status = 400;
        throw err;
      }

      const err = new Error(
        "Could not verify this email domain right now. Please check your spelling or sign in with Google."
      );
      err.status = 400;
      throw err;
    }

    return email;
  },
};
