import fs from "fs";
import OpenAI from "openai";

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
    response_format: "verbose_json", // REQUIRED for timestamps
    timestamp_granularities: ["word"], // Get per-word timing
  });

  let words = [];
  if (response.words && response.words.length > 0) {
    words = response.words;
  } else if (response.segments) {
    words = response.segments.flatMap(seg => seg.words || []);
  }

  if (!words || words.length === 0) {
    throw new Error("No words detected in transcription");
  }

  return words.map(w => ({
    word: w.word,
    start: w.start,
    end: w.end,
  }));
}