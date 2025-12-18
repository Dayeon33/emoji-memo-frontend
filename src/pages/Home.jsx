import { Link, useNavigate } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { items } from "../data/items";
import "../styles/retro.css";
import { applyMoodToRoot, getSavedMood, MOODS } from "../theme/moodTheme";
import DMChat from "../components/DMChat";
import AuthStatus from "../components/AuthStatus";

import CreateItemModal from "../components/CreateItemModal";
import { loadUserItems } from "../lib/userItems";
import { loadSession } from "../lib/session";

export default function Home() {
  const nav = useNavigate();

  useEffect(() => {
    const saved = getSavedMood();
    if (saved) applyMoodToRoot(saved);
  }, []);

  const moodKey = getSavedMood() || "cool";
  const moodEmoji = MOODS?.[moodKey]?.label || "🙂";

  const [dmOpen, setDmOpen] = useState(false);

  const [openCreate, setOpenCreate] = useState(false);
  const [userItems, setUserItems] = useState(() => loadUserItems());

  // ✅ NEW: Login first 모달(기존 CSS 재사용)
  const [showLoginFirst, setShowLoginFirst] = useState(false);
  const closeLoginFirst = () => setShowLoginFirst(false);

  const allItems = useMemo(() => {
    return [...userItems, ...items];
  }, [userItems]);

  const goToItem = (itemId) => {
    const safe = encodeURIComponent(String(itemId ?? "").trim());
    if (!safe) return;
    nav(`/product/${safe}`);
  };

  // ✅ NEW: 출품 버튼 클릭 시 로그인 체크
  const onClickShare = () => {
    const s = loadSession();
    const token = s?.access_token || s?.token || null;

    if (!token) {
      setShowLoginFirst(true);
      window.setTimeout(() => setShowLoginFirst(false), 1400);
      return;
    }
    setOpenCreate(true);
  };

  return (
    <div className="appShell">
      <aside className="sidebar">
        <div className="sideHeader">EMOJI Memo</div>

        <div className="sideSection">
          <div className="sideTitle">Navigate</div>

          <div className="sideList">
            <span className="sideHint">Mood: {moodEmoji}</span>

            <div style={{ fontWeight: 900, marginTop: 10, fontSize: 16 }}>
              Login
            </div>

            <AuthStatus />

            <div
              style={{
                marginTop: 16,
                fontSize: 28,
                fontWeight: 900,
                lineHeight: 1.05,
                letterSpacing: -0.3,
              }}
            >
              Secondhand finds,
              <br />
              firsthand feelings
            </div>
          </div>
        </div>

        <div className="sideSection">
          <div className="sideList">
            <button
              className="sideLink dmBlink"
              type="button"
              onClick={() => setDmOpen(true)}
              style={{
                background: "transparent",
                border: "none",
                padding: 0,
                cursor: "inherit",
                textAlign: "left",
                display: "inline-flex",
                alignItems: "baseline",
                gap: 8,
              }}
            >
              <span style={{ fontSize: 18, fontWeight: 900 }}>DM ✨</span>
              <span style={{ fontSize: 13, fontWeight: 800, opacity: 0.9 }}>
                (Click ME!)
              </span>
            </button>
          </div>
        </div>

        <div className="sideSection">
          <div className="sideTitle">Social</div>
          <div className="sideList">
            <a
              className="sideLink"
              href="#"
              onClick={(e) => e.preventDefault()}
              style={{ cursor: "inherit" }}
            >
              Instagram
            </a>
            <a
              className="sideLink"
              href="#"
              onClick={(e) => e.preventDefault()}
              style={{ cursor: "inherit" }}
            >
              X
            </a>
            <a
              className="sideLink"
              href="#"
              onClick={(e) => e.preventDefault()}
              style={{ cursor: "inherit" }}
            >
              TikTok
            </a>
          </div>
        </div>
      </aside>

      <main className="page">
        <header className="topbar" style={{ marginBottom: 32 }}>
          <div className="brand" style={{ fontSize: 20, fontWeight: 800 }}>
            Welcome!
          </div>
        </header>

        <div className="homeWrap" style={{ marginTop: 12 }}>
          <div className="grid">
            {allItems.map((it) => {
              const safeId = encodeURIComponent(String(it?.id ?? "").trim());

              if (!safeId) {
                return (
                  <div
                    key={Math.random()}
                    className="frameCard frameCard--disabled"
                    title="Missing item id"
                  >
                    <div className="frameThumbWrap">
                      <img
                        className="frameThumb"
                        src={it.imageUrl}
                        alt={it.title}
                      />
                    </div>
                    <div className="frameBody">
                      <div className="frameTitle">
                        {it.emoji} {it.title}
                      </div>
                      <div className="frameMeta">{it.by}</div>
                      <div className="framePrice">
                        ¥{Number(it.priceJPY || 0).toLocaleString()}
                      </div>
                      <div className="frameWarn">⚠️ missing id</div>
                    </div>
                  </div>
                );
              }

              return (
                <Link
                  key={safeId}
                  className="frameCard"
                  to={`/product/${safeId}`}
                  style={{ textDecoration: "none", cursor: "inherit" }}
                >
                  <div className="frameThumbWrap">
                    <img
                      className="frameThumb"
                      src={it.imageUrl}
                      alt={it.title}
                    />
                  </div>

                  <div className="frameBody">
                    <div className="frameTitle">
                      {it.emoji} {it.title}
                    </div>
                    <div className="frameMeta">{it.by}</div>
                    <div className="framePrice">
                      ¥{Number(it.priceJPY || 0).toLocaleString()}
                    </div>

                    <div className="frameTag">Tap to view</div>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* ✅ CTA */}
          <div className="shareCta">
            <div className="shareCtaText">
              Do you want share your emotions as well?
            </div>
            <button
              className="shareCtaBtn"
              type="button"
              onClick={onClickShare}
            >
              Yes!
            </button>
          </div>
        </div>

        <DMChat
          open={dmOpen}
          onClose={() => setDmOpen(false)}
          moodEmoji={moodEmoji}
          items={allItems}
          onGoToItem={goToItem}
        />

        <CreateItemModal
          open={openCreate}
          onClose={() => setOpenCreate(false)}
          onCreated={(newItem) => setUserItems((prev) => [newItem, ...prev])}
        />

        {/* ✅ Login first 모달 (Product에서 쓰던 것과 동일) */}
        {showLoginFirst ? (
          <div
            className="loginFirstOverlay"
            onClick={closeLoginFirst}
            role="presentation"
          >
            <div
              className="loginFirstModal"
              onClick={(e) => e.stopPropagation()}
              role="presentation"
            >
              <div className="loginFirstTitle">Login first!</div>
              <button
                className="loginFirstBtn"
                type="button"
                onClick={closeLoginFirst}
              >
                OK
              </button>
            </div>
          </div>
        ) : null}
      </main>
    </div>
  );
}
