import OpenAI from "openai";
import fs from "fs";
import dotenv from "dotenv";
dotenv.config();

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function transcribeAudio(audioPath) {
  const fileStream = fs.createReadStream(audioPath);

  const resp = await client.audio.transcriptions.create({
    file: fileStream,
    model: "whisper-1",
    response_format: "verbose_json", // gives timestamps
    timestamp_granularities: ["segment"],
  });

  return resp.segments.map((s) => ({
    text: s.text.trim(),
    start: s.start,
    end: s.end,
  }));
}