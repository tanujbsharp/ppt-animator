import fs from 'fs';
import speech from '@google-cloud/speech';

const client = new speech.SpeechClient();

export async function transcribeWithWordTiming(audioPath) {
  const audioBytes = fs.readFileSync(audioPath).toString('base64');

  const request = {
    audio: { content: audioBytes },
    config: {
      encoding: 'LINEAR16', // Or change to MP3/OGG depending on your input
      sampleRateHertz: 16000, // Adjust based on your audio file
      languageCode: 'en-US',
      enableWordTimeOffsets: true
    },
  };

  const [response] = await client.recognize(request);

  const wordTimings = [];
  for (const result of response.results) {
    const alt = result.alternatives[0];
    for (const wordInfo of alt.words) {
      wordTimings.push({
        word: wordInfo.word,
        startTime: parseFloat(wordInfo.startTime.seconds || 0) + (wordInfo.startTime.nanos || 0) / 1e9,
        endTime: parseFloat(wordInfo.endTime.seconds || 0) + (wordInfo.endTime.nanos || 0) / 1e9,
      });
    }
  }

  return wordTimings;
}