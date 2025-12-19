import express from "express";
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

console.log("🔥 SERVER USING GEMMA MODEL 🔥");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static("public"));

app.post("/generate-comic", async (req, res) => {
  console.log("🔥 /generate-comic HIT");

  try {
    const { prompt, panels } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: "Prompt missing" });
    }

    const response = await axios.post(
      "https://generativelanguage.googleapis.com/v1beta/models/gemma-3-1b-it:generateContent",
      {
        contents: [
          {
            role: "user",
            parts: [
              {
                text: `
Create a comic.

FORMAT:
TITLE:
DESCRIPTION:
PANELS:
1. ...
2. ...

Idea: ${prompt}
Panels: ${panels || 4}
`
              }
            ]
          }
        ]
      },
      {
        params: {
          key: process.env.GEMINI_API_KEY
        }
      }
    );

    const text =
      response.data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!text) {
      return res.status(500).json({ error: "Empty Gemma response" });
    }

    res.json({
      text,
      images: []
    });

  } catch (err) {
    console.error("❌ GEMMA ERROR:", err.response?.data || err.message);
    res.status(500).json({ error: "Gemma API failed" });
  }
});

app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
