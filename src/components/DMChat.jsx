// frontend/src/components/DMChat.jsx
import { useEffect, useMemo, useRef, useState } from "react";
import "../styles/dmchat.css";

export default function DMChat({
  open,
  onClose,
  moodEmoji = "🙂",
  items = [],
  onGoToItem, // ✅ (itemId) => void  (페이지 전환용)
}) {
  const [messages, setMessages] = useState([]);
  const [showChoices, setShowChoices] = useState(false);
  const bodyRef = useRef(null);

  const botName = useMemo(() => `${moodEmoji}`, [moodEmoji]);

  useEffect(() => {
    if (!open) return;

    setMessages((prev) => {
      if (prev.length > 0) return prev;
      return [
        {
          id: crypto.randomUUID?.() ?? String(Date.now()),
          role: "bot",
          type: "text",
          text: "Hey! how is everything today.",
        },
      ];
    });

    setShowChoices(true);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const el = bodyRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messages, open]);

  const addUser = (text) => {
    setMessages((prev) => [
      ...prev,
      {
        id: crypto.randomUUID?.() ?? String(Date.now()),
        role: "user",
        type: "text",
        text,
      },
    ]);
  };

  const addBotText = (text) => {
    setMessages((prev) => [
      ...prev,
      {
        id: crypto.randomUUID?.() ?? String(Date.now()),
        role: "bot",
        type: "text",
        text,
      },
    ]);
  };

  const addBotPick = ({ itemId, title, emoji, reason }) => {
    setMessages((prev) => [
      ...prev,
      {
        id: crypto.randomUUID?.() ?? String(Date.now()),
        role: "bot",
        type: "pick",
        itemId,
        title,
        emoji,
        reason,
      },
    ]);
  };

  const pickBySeed = (seedStr) => {
    if (!items.length) return null;
    let seed = 0;
    for (let i = 0; i < seedStr.length; i++)
      seed = (seed * 31 + seedStr.charCodeAt(i)) >>> 0;
    const idx = seed % items.length;
    return items[idx];
  };

  const handleRecommend = () => {
    addUser("Tell me your recommendations");
    setShowChoices(false);

    addBotText("Got it — give me a sec…");

    setTimeout(() => {
      const picked = pickBySeed(`rec-${moodEmoji}-${Date.now()}`);
      if (!picked) {
        addBotText("Hmm… I can’t see any items right now.");
        setShowChoices(true);
        return;
      }

      const reason = `Because your vibe feels like ${moodEmoji} today.`;

      addBotPick({
        itemId: picked.id,
        title: picked.title,
        emoji: picked.emoji,
        reason,
      });

      // ✅ 자동 전환은 “원할 때만” 버튼으로 하자 (여기서는 자동 전환 안 함)
      setShowChoices(true);
    }, 350);
  };

  const handleLucky = () => {
    addUser("Lucky Draw");
    setShowChoices(false);

    addBotText("Spinning the wheel… 🎲");

    setTimeout(() => {
      const picked = pickBySeed(`lucky-${Date.now()}-${Math.random()}`);
      if (!picked) {
        addBotText("No items found — unlucky 😅");
        setShowChoices(true);
        return;
      }

      const reason = "Random pick — sometimes the best finds are accidents.";

      addBotPick({
        itemId: picked.id,
        title: picked.title,
        emoji: picked.emoji,
        reason,
      });

      setShowChoices(true);
    }, 350);
  };

  const goToItemFromChat = (e, itemId) => {
    e.preventDefault();
    e.stopPropagation();

    // ✅ DM 닫고 → 페이지 전환
    onClose?.();
    window.setTimeout(() => {
      onGoToItem?.(itemId);
    }, 60);
  };

  const renderMessage = (m) => {
    if (m.type === "pick") {
      return (
        <div className="dmPickCard">
          <div className="dmPickTop">
            <div className="dmPickTitle">
              {m.emoji} {m.title}
            </div>
            <div className="dmPickReason">{m.reason}</div>
          </div>

          <button
            className="dmPickBtn"
            type="button"
            onClick={(e) => goToItemFromChat(e, m.itemId)}
          >
            Go to this item →
          </button>
        </div>
      );
    }

    return String(m.text)
      .split("\n")
      .map((line, idx) => <div key={idx}>{line}</div>);
  };

  return (
    <>
      <div
        className={`dmBackdrop ${open ? "isOpen" : ""}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={`dmDrawer ${open ? "isOpen" : ""}`}
        role="dialog"
        aria-modal="false"
        aria-label="DM chat"
      >
        <div className="dmHeader">
          <div className="dmTitle">
            <span className="dmAvatar">{botName}</span>
            <span className="dmTitleText">DM</span>
          </div>
          <button
            className="dmClose"
            type="button"
            onClick={onClose}
            aria-label="Close DM"
          >
            ✕
          </button>
        </div>

        <div className="dmBody" ref={bodyRef}>
          {messages.map((m) => (
            <div
              key={m.id}
              className={`dmRow ${m.role === "user" ? "isUser" : "isBot"}`}
            >
              {m.role === "bot" && (
                <div className="dmMiniAvatar">{botName}</div>
              )}
              <div className={`dmBubble ${m.role === "user" ? "user" : "bot"}`}>
                {renderMessage(m)}
              </div>
            </div>
          ))}
        </div>

        {showChoices && (
          <div className="dmChoices">
            <button
              className="dmChoice"
              type="button"
              onClick={handleRecommend}
            >
              1. Tell me your recommendations
            </button>
            <button className="dmChoice" type="button" onClick={handleLucky}>
              2. Lucky Draw
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
