// services/gcloudSpeechService.js
import fs from 'fs';
import speech from '@google-cloud/speech';

const client = new speech.SpeechClient();

export async function transcribeAudio(audioPath) {
  const file = fs.readFileSync(audioPath);
  const audioBytes = file.toString('base64');

  const request = {
    audio: { content: audioBytes },
    config: {
      encoding: 'LINEAR16',
      languageCode: 'en-US',
      enableWordTimeOffsets: true,
      model: 'default'
    },
  };

  const [response] = await client.recognize(request);

  const words = [];
  response.results.forEach(result => {
    const alt = result.alternatives[0];
    alt.words.forEach(wordInfo => {
      words.push({
        word: wordInfo.word,
        startTime: wordInfo.startTime.seconds + wordInfo.startTime.nanos / 1e9,
        endTime: wordInfo.endTime.seconds + wordInfo.endTime.nanos / 1e9
      });
    });
  });

  return words;
}