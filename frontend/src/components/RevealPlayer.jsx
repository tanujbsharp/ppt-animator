import React, { useEffect, useRef, useState } from "react";

function RevealPlayer({ audioSrc, timestamps }) {
  const audioRef = useRef(null);
  const [currentSentence, setCurrentSentence] = useState(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !timestamps || timestamps.length === 0) return;

    const onTimeUpdate = () => {
      const currentTime = audio.currentTime;

      const current = timestamps.find(
        (ts) => currentTime >= ts.start && currentTime < ts.end
      );

      setCurrentSentence(current);
    };

    audio.addEventListener("timeupdate", onTimeUpdate);
    return () => audio.removeEventListener("timeupdate", onTimeUpdate);
  }, [timestamps]);

  return (
    <div style={{ padding: "2rem", fontFamily: "sans-serif" }}>
      <h1>PPT + Voiceover Sync</h1>

      <audio ref={audioRef} controls src={audioSrc} style={{ marginBottom: "2rem" }} />

      {currentSentence && (
        <div
          style={{
            fontSize: "1.8rem",
            fontWeight: "bold",
            color: "red",
            transition: "opacity 0.3s ease",
          }}
        >
          {currentSentence.text}
        </div>
      )}
    </div>
  );
}

export default RevealPlayer;