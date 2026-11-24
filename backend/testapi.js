import dotenv from "dotenv";
dotenv.config();

const model = "gemini-3.5-flash-lite";
const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

const res = await fetch(url, {
  method: "POST",
  headers: {
    "content-type": "application/json",
    "x-goog-api-key": process.env.GEMINI_API_KEY,
  },
  body: JSON.stringify({
    contents: [{ role: "user", parts: [{ text: "Say hi in three words" }] }],
  }),
});

console.log(res.status);
console.log(await res.text());
