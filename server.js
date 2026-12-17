
import express from "express";

const app = express();
app.use(express.json({ limit: "10mb" }));
app.use(express.static("."));

app.post("/api/tts", async (req, res) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "API Key belum dipasang di server."
      });
    }

    const { promptText, voiceName } = req.body;

    if (!promptText || !["Aoede", "Puck"].includes(voiceName)) {
      return res.status(400).json({
        error: "Teks atau pilihan suara tidak valid."
      });
    }

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: promptText }]
          }],
          generationConfig: {
            responseModalities: ["AUDIO"],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: {
                  voiceName
                }
              }
            }
          }
        })
      }
    );

    const data = await response.json();
    return res.status(response.status).json(data);

  } catch (error) {
    return res.status(500).json({
      error: "Gagal menghubungi layanan TTS."
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`VOXIFY AI berjalan di port ${PORT}`);
});
