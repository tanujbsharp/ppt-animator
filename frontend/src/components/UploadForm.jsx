import React, { useState, useRef, useEffect } from "react";

const UploadForm = () => {
  const [pptFile, setPptFile] = useState(null);
  const [audioFile, setAudioFile] = useState(null);

  const [audioUrl, setAudioUrl] = useState(null);
  const [syncData, setSyncData] = useState([]);
  const [currentSentence, setCurrentSentence] = useState(null);

  const audioRef = useRef(null);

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

      setAudioUrl(`http://localhost:5001/${data.audioFilePath}`);
      setSyncData(data.syncData);
    } catch (err) {
      console.error(err);
      alert(`Error: ${err.message}`);
    }
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || syncData.length === 0) return;

    const onTimeUpdate = () => {
      const currentTime = audio.currentTime;
      const current = syncData.find(
        (s) => currentTime >= s.start && currentTime < s.end
      );
      setCurrentSentence(current || null);
    };

    audio.addEventListener("timeupdate", onTimeUpdate);
    return () => audio.removeEventListener("timeupdate", onTimeUpdate);
  }, [syncData]);

  return (
    <div style={{ padding: "2rem", fontFamily: "sans-serif" }}>
      <h1>PPT + Voiceover Sync</h1>

      <form onSubmit={handleSubmit} style={{ marginBottom: "1rem" }}>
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
        <>
          <audio ref={audioRef} controls src={audioUrl} />

          <div
            style={{
              marginTop: "2rem",
              fontSize: "1.8rem",
              fontWeight: "bold",
              color: "red",
              minHeight: "3rem",
              transition: "opacity 0.3s ease",
            }}
          >
            {currentSentence?.text}
          </div>
        </>
      )}
    </div>
  );
};

export default UploadForm;