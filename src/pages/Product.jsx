import { useMemo, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { items as baseItems } from "../data/items";
import "../styles/retro.css";
import { MOODS, getSavedMood } from "../theme/moodTheme";
import { loadSession } from "../lib/session";
import { loadUserItems } from "../lib/userItems";

export default function Product() {
  const params = useParams();
  const nav = useNavigate();
  const [showLoginFirst, setShowLoginFirst] = useState(false);

  const rawParam = params.id ?? params.slug ?? "";

  const normalizedId = useMemo(() => {
    const raw = rawParam == null ? "" : String(rawParam);
    try {
      return decodeURIComponent(raw).trim();
    } catch {
      return raw.trim();
    }
  }, [rawParam]);

  const allItems = useMemo(() => {
    return [...loadUserItems(), ...baseItems];
  }, []);

  const item = useMemo(() => {
    return allItems.find((x) => String(x.id) === normalizedId);
  }, [allItems, normalizedId]);

  const moodKey = getSavedMood() || "cool";
  const moodEmoji = MOODS[moodKey]?.label || "🙂";

  const orderTag = useMemo(() => {
    const n = Math.floor(100000 + Math.random() * 900000);
    return `${moodEmoji} #${String(item?.id || "").replace(/^u-/, "")}`;
  }, [moodEmoji, item]);

  const goCheckout = () => {
    const safeId = encodeURIComponent(String(normalizedId ?? "").trim());
    if (!safeId) return;

    const s = loadSession();
    const token = s?.access_token || s?.token || null;

    if (!token) {
      setShowLoginFirst(true);
      window.setTimeout(() => setShowLoginFirst(false), 1400);
      return;
    }

    nav(`/checkout/${safeId}`, { state: { orderTag } });
  };

  if (!item) {
    return (
      <div className="appShell">
        <main className="page">
          <div className="productWrap">
            <div>Item not found.</div>
            <div style={{ marginTop: 8, color: "var(--muted)", fontSize: 12 }}>
              Requested id: <b>{normalizedId || "(empty)"}</b>
            </div>
            <div style={{ marginTop: 10 }}>
              <Link className="navItem" to="/home">
                back
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="appShell">
      <aside className="sidebar">
        <div className="sideHeader">EMOJI Memo</div>

        <div className="sideSection">
          <div className="sideTitle">Navigate</div>
          <div className="sideList">
            <Link className="sideLink" to="/home">
              ← Back to items
            </Link>
          </div>
        </div>

        <div className="sideSection">
          <div className="sideTitle">Policy</div>
          <div className="sideList">
            <span className="sideHint">Shipping: Free if you pay</span>
            <span className="sideHint">Returns: No returns</span>
          </div>
        </div>
      </aside>

      <main className="page">
        <header className="topbar">
          <div className="brand">Good Choice!</div>
          <nav className="nav">
            <Link className="navItem" to="/home">
              items
            </Link>
          </nav>
        </header>

        <div className="productWrap">
          <div className="productGrid">
            <div>
              <img
                className="productImg"
                src={item.imageUrl}
                alt={item.title}
              />
            </div>

            <div>
              <div className="productTitle">
                {item.emoji} {item.title}
              </div>

              {/* ✅ 판매자 정보: 원 옆에 ID */}
              <div
                className="sellerProfile"
                style={{ alignItems: "center", gap: 12 }}
              >
                <img
                  className="sellerAvatar"
                  src={item.sellerAvatarUrl}
                  alt={item.sellerNickname}
                />

                <div
                  className="sellerText"
                  style={{ display: "flex", flexDirection: "column" }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      fontWeight: 900,
                    }}
                  >
                    <span>{item.sellerNickname}</span>
                    <span
                      style={{
                        fontSize: 13,
                        opacity: 0.9,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {moodEmoji} #{String(item.id).replace(/^u-/, "")}
                    </span>
                  </div>
                </div>
              </div>

              <div className="sellerNote">
                <b>Seller’s note</b>
                <div style={{ marginTop: 6 }}>{item.sellerNote}</div>
              </div>

              <div className="productPrice">
                ¥{Number(item.priceJPY || 0).toLocaleString()}
              </div>

              <div className="buyRow">
                <button className="buyBtn" type="button" onClick={goCheckout}>
                  Buy now
                </button>
                <span style={{ color: "var(--muted)", fontSize: 12 }}>
                  (payment API not connected)
                </span>
              </div>

              <div className="metaGrid">
                <div className="metaBox">
                  <b>Size</b>
                  <div>{item.size}</div>
                </div>
                <div className="metaBox">
                  <b>Condition</b>
                  <div>{item.condition}</div>
                </div>
              </div>

              <div className="infoList">
                <b>Info</b>
                {(item.info || []).map((line, idx) => (
                  <div key={idx} className="infoLine">
                    {line}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {showLoginFirst && (
          <div
            className="loginFirstOverlay"
            onClick={() => setShowLoginFirst(false)}
          >
            <div
              className="loginFirstModal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="loginFirstTitle">Login first!</div>
              <button
                className="loginFirstBtn"
                onClick={() => setShowLoginFirst(false)}
              >
                OK
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
