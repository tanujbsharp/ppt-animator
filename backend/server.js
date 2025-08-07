import express from 'express';
import multer from 'multer';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';

import { pptToHtmlDirect } from './services/pptService.js';
import { transcribeWithWordTiming } from './services/syncService.js';

dotenv.config();
const app = express();
app.use(cors());

const uploadDir = 'uploads/';
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

const upload = multer({ dest: uploadDir });

app.post('/api/upload', upload.fields([{ name: 'ppt' }, { name: 'audio' }]), async (req, res) => {
  try {
    if (!req.files?.ppt || !req.files?.audio) {
      return res.status(400).json({ error: 'PPT and audio files are required' });
    }

    const pptPath = req.files.ppt[0].path;
    const audioPath = req.files.audio[0].path;

    const htmlPath = await pptToHtmlDirect(pptPath);
    const transcription = await transcribeWithWordTiming(audioPath);

    return res.json({
      htmlPath,
      transcription
    });
  } catch (err) {
    console.error('Processing error:', err);
    return res.status(500).json({ error: 'Internal server error', details: err.message });
  }
});
app.get('/', (req, res) => {
    res.send('Backend server is running.');
  });
app.listen(5001, () => console.log('Server running on http://localhost:5001'));