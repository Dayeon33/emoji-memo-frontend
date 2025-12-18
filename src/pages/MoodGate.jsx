// frontend/src/pages/MoodGate.jsx
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/retro.css";
import { MOODS, applyMoodToRoot } from "../theme/moodTheme";

export default function MoodGate() {
  const nav = useNavigate();
  const [picked, setPicked] = useState(null);
  const [phase, setPhase] = useState("choose"); // choose | confirm | loading | fadeout

  const moodButtons = useMemo(
    () => [
      { key: "cool", title: "😎", subtitle: "Cool / city mode" },
      { key: "love", title: "❤️", subtitle: "Cute / love mode" },
      { key: "sleepy", title: "😴", subtitle: "Dream / sleepy mode" },
    ],
    []
  );

  const pick = (key) => {
    if (phase !== "choose") return;
    setPicked(key);
    applyMoodToRoot(key);
    setPhase("confirm");

    window.setTimeout(() => setPhase("loading"), 650);
    window.setTimeout(() => setPhase("fadeout"), 650 + 3800);
    window.setTimeout(() => nav("/home"), 650 + 3800 + 850);
  };

  const chosenLabel = picked ? MOODS[picked]?.label : "";

  return (
    <div className={`xpDesktop ${phase === "fadeout" ? "dreamFadeOut" : ""}`}>
      <div className="xpIcons">
        <div className="xpIcon">
          <div className="xpIconEmoji">🖥️</div>
          <div className="xpIconText">My Computer</div>
        </div>
        <div className="xpIcon">
          <div className="xpIconEmoji">🌐</div>
          <div className="xpIconText">Internet</div>
        </div>
        <div className="xpIcon">
          <div className="xpIconEmoji">🗑️</div>
          <div className="xpIconText">Recycle Bin</div>
        </div>
        <div className="xpIcon">
          <div className="xpIconEmoji">📁</div>
          <div className="xpIconText">memories</div>
        </div>
      </div>

      <div className="xpWindowWrap">
        <div className="xpWindow">
          <div className="xpTitleBar">
            <div className="xpTitleLeft">
              <span className="xpTitleDot" />
              <span className="xpTitle">EMOJI Memo — mood check</span>
            </div>

            <button className="xpCloseBtn" type="button" aria-label="close">
              ✕
            </button>
          </div>

          <div className="xpBody">
            <div className="gateTitle">Hello! How are you feeling today?</div>
            <div className="gateSub">
              Choose one emoji that best matches your mood.
            </div>

            <div className="gateChoices">
              {moodButtons.map((b) => (
                <button
                  key={b.key}
                  className={`gateChoice ${
                    picked === b.key ? "gateChoiceActive" : ""
                  }`}
                  onClick={() => pick(b.key)}
                  type="button"
                >
                  <div className="gateEmoji">{b.title}</div>
                  <div className="gateLabel">{b.subtitle}</div>
                </button>
              ))}
            </div>

            {phase !== "choose" && (
              <div className="gateAfter">
                <div className="gateAfterLine">
                  Great. I’ll gift you a small memory trip {chosenLabel}
                </div>

                {phase === "loading" && (
                  <div className="gateLoading">
                    <div className="gateSpinner" />
                    <div className="gateLoadingText">
                      Loading your memory palette…
                    </div>
                  </div>
                )}

                {phase === "fadeout" && (
                  <div className="gateLoading">
                    <div className="gateLoadingText">
                      Close your eyes for a second…
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="xpTaskbar">
        <div className="xpStart">start</div>
        <div className="xpTask">
          EMOJI Memo {picked ? `— ${MOODS[picked]?.name}` : ""}
        </div>
        <div className="xpClock">12:34</div>
      </div>

      <div className={`dreamOverlay ${phase === "fadeout" ? "on" : ""}`} />
    </div>
  );
}
