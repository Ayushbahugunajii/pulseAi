export async function askClaude({ system, prompt, maxTokens = 1500,json=false }) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is not set in backend/.env");

  const primaryModel = (process.env.AI_MODEL || "gemini-3.5-flash-lite").trim();
  const candidateModels = Array.from(
    new Set([primaryModel, "gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-3.5-flash"])
  );

  let lastError = null;

  for (const model of candidateModels) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-goog-api-key": key,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: {
            maxOutputTokens: maxTokens,
            ...(json ? { responseMimeType: "application/json" } : {}),
          },
        }),
      });

      const raw = await res.text();
      let data = {};
      try {
        data = JSON.parse(raw);
      } catch {}

      if (!res.ok) {
        // If 503 / 429 / 404, try next model
        if ([503, 429, 404].includes(res.status)) {
          console.warn(`Model ${model} returned ${res.status}, trying fallback...`);
          lastError = new Error(`AI model ${model} failed (${res.status}): ${data?.error?.message || raw.slice(0, 200)}`);
          continue;
        }
        console.error("AI FAIL:", res.status, url, raw.slice(0, 300));
        const msg = data?.error?.message || raw.slice(0, 200);
        throw new Error(`AI request failed (${res.status}): ${msg}`);
      }

      const parts = data?.candidates?.[0]?.content?.parts || [];
      const text = parts.map((p) => p.text || "").join("");
      if (!text.trim()) {
        const reason = data?.candidates?.[0]?.finishReason || "unknown";
        throw new Error(`AI returned an empty response (reason: ${reason})`);
      }
      return text;
    } catch (err) {
      lastError = err;
      if (err.message?.includes("failed (503)") || err.message?.includes("fetch failed")) {
        continue;
      }
      throw err;
    }
  }

  throw lastError || new Error("All AI models failed to respond");
}

export function parseJsonLoose(text) {
  let cleaned = text.replace(/```json/gi, "").replace(/```/g, "").trim();
  const firstBrace = cleaned.indexOf("{");
  const firstBracket = cleaned.indexOf("[");
  let startIdx = -1;
  if (firstBrace !== -1 && firstBracket !== -1) {
    startIdx = Math.min(firstBrace, firstBracket);
  } else {
    startIdx = firstBrace !== -1 ? firstBrace : firstBracket;
  }
  if (startIdx !== -1) {
    const isObj = cleaned[startIdx] === "{";
    const lastIdx = isObj ? cleaned.lastIndexOf("}") : cleaned.lastIndexOf("]");
    if (lastIdx !== -1 && lastIdx > startIdx) {
      cleaned = cleaned.slice(startIdx, lastIdx + 1);
    }
  }
  return JSON.parse(cleaned);
}
