// frontend/src/pages/SleepyPlayer.jsx
import React, { useMemo } from "react";

export default function SleepyPlayer({ onExit }) {
  const videoId = "jfKfPfyJRdk";

  // Autoplay usually works because user just clicked the emoji (user gesture),
  // but some browsers may still require one click on the player.
  const embedUrl = useMemo(() => {
    return (
      `https://www.youtube.com/embed/${videoId}` +
      `?autoplay=1&controls=1&rel=0&modestbranding=1&playsinline=1` +
      `&loop=1&playlist=${videoId}`
    );
  }, []);

  const exitSleepy = () => {
    // switch away from sleepy so the website shows again
    localStorage.setItem("emoji_mood", "cool");
    onExit?.();
    // no navigation needed: App.jsx will re-render your normal site automatically
  };

  return (
    <div
      style={{
        height: "100vh",
        width: "100vw",
        background: "#0b0c14",
        display: "grid",
        gridTemplateRows: "52px 1fr",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "10px 12px",
          borderBottom: "1px solid rgba(255,255,255,0.12)",
          color: "rgba(255,255,255,0.92)",
          fontFamily:
            '"Trebuchet MS", "Verdana", "Helvetica Neue", Arial, system-ui, sans-serif',
        }}
      >
        <div style={{ fontWeight: 900, letterSpacing: "0.8px" }}>
          😴 Sleepy mode — If your sleepy, just SLEEP! Here's a playlist to make
          you relax. Enjoy!
        </div>

        <button
          onClick={exitSleepy}
          style={{
            border: "1px solid rgba(255,255,255,0.18)",
            background: "rgba(255,255,255,0.10)",
            color: "rgba(255,255,255,0.92)",
            padding: "8px 12px",
            borderRadius: "999px",
            fontWeight: 800,
            cursor: "pointer",
          }}
        >
          Exit
        </button>
      </div>

      <div style={{ position: "relative" }}>
        <iframe
          title="lofi"
          src={embedUrl}
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            border: 0,
          }}
        />
      </div>
    </div>
  );
}
