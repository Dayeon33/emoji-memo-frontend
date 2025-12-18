// frontend/src/App.jsx
import React, { useEffect, useMemo, useState } from "react";
import SleepyPlayer from "./pages/SleepyPlayer.jsx";
import AppRoutes from "./AppRoutes.jsx";

export default function App() {
  const [mood, setMood] = useState(
    () => localStorage.getItem("emoji_mood") || ""
  );

  useEffect(() => {
    const t = setInterval(() => {
      const next = localStorage.getItem("emoji_mood") || "";
      setMood(next);
    }, 200);
    return () => clearInterval(t);
  }, []);

  const isSleepy = useMemo(() => mood === "sleepy", [mood]);

  if (isSleepy) {
    return (
      <SleepyPlayer
        onExit={() => setMood(localStorage.getItem("emoji_mood") || "")}
      />
    );
  }

  // ✅ Router는 여기서 감싸지 않음 (main.jsx에서 감쌀 것)
  return <AppRoutes />;
}
