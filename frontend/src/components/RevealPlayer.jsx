import React, { useEffect, useRef, useState } from "react";

function RevealPlayer({ audioSrc, timestamps }) {
  const audioRef = useRef(null);
  const [currentWordIndex, setCurrentWordIndex] = useState(-1);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !timestamps || timestamps.length === 0) return;

    const onTimeUpdate = () => {
      const currentTime = audio.currentTime;
      let index = timestamps.findIndex(
        (ts, i) =>
          currentTime >= ts.start &&
          (i === timestamps.length - 1 || currentTime < timestamps[i + 1].start)
      );
      setCurrentWordIndex(index);
    };

    audio.addEventListener("timeupdate", onTimeUpdate);

    return () => {
      audio.removeEventListener("timeupdate", onTimeUpdate);
    };
  }, [timestamps]);

  return (
    <div>
      {/* Show animated words */}
      <div style={{ fontSize: "2rem", margin: "20px 0" }}>
        {timestamps.map((ts, index) => (
          <span
            key={index}
            style={{
              color: index === currentWordIndex ? "red" : "black",
              marginRight: "5px",
              transition: "color 0.3s ease",
            }}
          >
            {ts.word}
          </span>
        ))}
      </div>

      {/* Audio playback */}
      <audio controls ref={audioRef}>
        <source src={audioSrc} type="audio/mpeg" />
        Your browser does not support the audio element.
      </audio>
    </div>
  );
}

export default RevealPlayer;