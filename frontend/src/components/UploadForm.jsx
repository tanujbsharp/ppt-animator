import React, { useState, useRef, useEffect } from "react";

const UploadForm = () => {
  const [pptFile, setPptFile] = useState(null);
  const [audioFile, setAudioFile] = useState(null);

  const [audioUrl, setAudioUrl] = useState(null);
  const [syncData, setSyncData] = useState([]); // Whisper timestamps
  const [visibleWords, setVisibleWords] = useState([]); // Words revealed

  const audioRef = useRef(null);

  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!pptFile || !audioFile) {
      alert("Please upload both PPT and Audio files");
      return;
    }

    const formData = new FormData();
    formData.append("ppt", pptFile);
    formData.append("audio", audioFile);

    try {
      const res = await fetch("http://localhost:5001/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const errText = await res.text();
        throw new Error(`Upload failed: ${errText}`);
      }

      const data = await res.json();

      // Audio path
      setAudioUrl(`http://localhost:5001/uploads/${audioFile.name}`);

      // Sync data from Whisper (timestamps)
      if (data.syncData && data.syncData.length > 0) {
        setSyncData(data.syncData);
      } else {
        alert("No sync data returned");
      }
    } catch (err) {
      console.error(err);
      alert(`Error: ${err.message}`);
    }
  };

  // Reveal words based on current audio time
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || syncData.length === 0) return;

    const handleTimeUpdate = () => {
      const currentTime = audio.currentTime;
      const revealed = syncData.filter((w) => currentTime >= w.start);
      setVisibleWords(revealed);
    };

    audio.addEventListener("timeupdate", handleTimeUpdate);
    return () => audio.removeEventListener("timeupdate", handleTimeUpdate);
  }, [syncData]);

  return (
    <div style={{ padding: "20px", fontFamily: "sans-serif" }}>
      <h1>PPT + Voiceover Sync</h1>
      <form onSubmit={handleSubmit}>
        <input
          type="file"
          accept=".ppt,.pptx"
          onChange={(e) => setPptFile(e.target.files[0])}
        />
        <input
          type="file"
          accept="audio/*"
          onChange={(e) => setAudioFile(e.target.files[0])}
        />
        <button type="submit">Upload</button>
      </form>

      {audioUrl && (
        <div style={{ marginTop: "30px" }}>
          <audio ref={audioRef} controls src={audioUrl}></audio>
          <div style={{ marginTop: "20px", fontSize: "24px" }}>
            {visibleWords.map((w, i) => (
              <span key={i} style={{ marginRight: "5px" }}>
                {w.word}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default UploadForm;