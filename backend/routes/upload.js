import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { pptToHtmlDirect } from "../services/pptService.js";
import { generateSyncData } from "../services/syncService.js";

const router = express.Router();

// Multer setup (keep original filename)
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads"),
  filename: (req, file, cb) => cb(null, file.originalname), // keep original name
});

const upload = multer({ storage });

router.post("/upload", upload.fields([{ name: "ppt" }, { name: "audio" }]), async (req, res) => {
  try {
    const pptFile = req.files["ppt"][0];
    const audioFile = req.files["audio"][0];

    const pptPath = pptFile.path;
    const audioPath = audioFile.path;

    console.log("Received files:", { pptPath, audioPath });

    // Direct convert PPT -> HTML
    const htmlPath = await pptToHtmlDirect(pptPath);

    // Generate timed sync data
    const syncData = await generateSyncData(audioPath);

    res.json({
      htmlFilePath: htmlPath,
      audioFilePath: audioPath,
      syncData,
    });
  } catch (err) {
    console.error("UPLOAD ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});

export default router;