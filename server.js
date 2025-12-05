import express from "express";
import bodyParser from "body-parser";
import dotenv from "dotenv";
dotenv.config();

import { GoogleGenerativeAI } from "@google/generative-ai";
import OpenAI from "openai";

const app = express();
app.use(bodyParser.json({ limit: "20mb" }));

// GOOGLE GEMINI
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
const imageModel = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

// OPENAI SORA 2
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// GENERATE IMAGE
app.post("/generate-image", async (req, res) => {
  try {
    const { prompt } = req.body;

    const result = await imageModel.generateContent(prompt);

    const part = result.response.candidates[0].content.parts.find(
      (p) => p.inlineData
    );

    res.json({
      status: "success",
      image_base64: part.inlineData.data,
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

// GENERATE VIDEO (SORA 2)
app.post("/generate-video", async (req, res) => {
  try {
    const { prompt, duration = 5 } = req.body;

    const response = await openai.videos.generate({
      model: "sora-2",
      prompt,
      duration,
    });

    res.json({
      status: "success",
      video_url: response.data[0].url,
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

app.listen(process.env.PORT, () =>
  console.log("Server berjalan di port", process.env.PORT)
);
