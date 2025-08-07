import fs from "fs";
import OpenAI from "openai";
import dotenv from "dotenv";
dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function generateSyncData(audioPath) {
  if (!fs.existsSync(audioPath)) {
    throw new Error(`Audio file not found: ${audioPath}`);
  }

  const response = await openai.audio.transcriptions.create({
    file: fs.createReadStream(audioPath),
    model: "whisper-1",
    response_format: "verbose_json", // REQUIRED
    timestamp_granularities: ["segment"],
  });

  if (!response.segments || response.segments.length === 0) {
    throw new Error("No segments returned from Whisper");
  }

  return response.segments.map((seg) => ({
    text: seg.text.trim(),
    start: seg.start,
    end: seg.end,
  }));
}