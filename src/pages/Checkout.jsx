import { useEffect, useMemo, useState } from "react";
import { useParams, useLocation, useNavigate, Link } from "react-router-dom";
import { items as baseItems } from "../data/items";
import "../styles/retro.css";
import { MOODS, getSavedMood } from "../theme/moodTheme";

// ✅ NEW
import { loadUserItems } from "../lib/userItems";

export default function Checkout() {
  const params = useParams();
  const location = useLocation();
  const nav = useNavigate();

  const rawParam = params.id ?? "";

  const normalizedId = useMemo(() => {
    const raw = rawParam == null ? "" : String(rawParam);
    try {
      return decodeURIComponent(raw).trim();
    } catch {
      return raw.trim();
    }
  }, [rawParam]);

  // ✅ NEW: 유저 아이템 + 기본 아이템 합치기
  const allItems = useMemo(() => {
    return [...loadUserItems(), ...baseItems];
  }, []);

  const item = useMemo(() => {
    if (!normalizedId) return null;
    return allItems.find((x) => String(x.id) === normalizedId);
  }, [normalizedId, allItems]);

  const moodKey = getSavedMood() || "cool";
  const moodEmoji = MOODS?.[moodKey]?.label || "🙂";

  const orderTag = useMemo(() => {
    if (location.state?.orderTag) return location.state.orderTag;
    const n = Math.floor(100000 + Math.random() * 900000);
    return `${moodEmoji} #${n}`;
  }, [location.state, moodEmoji]);

  const [stage, setStage] = useState("pay"); // pay | done
  const [count, setCount] = useState(20);

  useEffect(() => {
    if (stage !== "done") return;
    setCount(20);
    const timer = setInterval(() => setCount((c) => c - 1), 1000);
    return () => clearInterval(timer);
  }, [stage]);

  useEffect(() => {
    if (stage !== "done") return;
    if (count > 0) return;
    nav("/", { replace: true });
  }, [count, stage, nav]);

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

  const confirmPurchase = () => setStage("done");

  return (
    <div className="appShell">
      <aside className="sidebar">
        <div className="sideHeader"> EMOJI Memo</div>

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
          <Link className="brand" to="/home">
            Are you sure? No turning back!
          </Link>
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
              <div className="productTitle">Checkout</div>
              <div className="productBy">
                {item.emoji} {item.title}
              </div>

              {stage === "pay" && (
                <>
                  <div className="sellerNote" style={{ marginTop: 14 }}>
                    <b>Order</b>
                    <div style={{ marginTop: 6 }}>{orderTag}</div>
                  </div>

                  <div className="infoList" style={{ marginTop: 14 }}>
                    <div className="infoLine">Name: {orderTag}</div>
                    <div className="infoLine">Credit card number: xxxxxx</div>
                    <div className="infoLine">Expiry: xxxxxx</div>
                    <div className="infoLine">CVC: xxxxxx</div>
                    <div className="infoLine">Delivery: xxxxxx</div>
                    <div className="infoLine">
                      Total: ¥{Number(item.priceJPY || 0).toLocaleString()}
                    </div>
                  </div>

                  <div className="buyRow" style={{ marginTop: 14 }}>
                    <button className="buyBtn" onClick={confirmPurchase}>
                      Purchase confirm
                    </button>
                    <button
                      className="navItem"
                      style={{ marginLeft: 10 }}
                      onClick={() => nav(-1)}
                    >
                      Cancel
                    </button>
                  </div>
                </>
              )}

              {stage === "done" && (
                <>
                  <div className="doneTitle" style={{ marginTop: 10 }}>
                    ✅ Purchase confirmed
                  </div>
                  <div className="doneText">
                    Your item will be delivered. <br />
                    We hope to see you soon.
                  </div>

                  <div className="doneText" style={{ marginTop: 10 }}>
                    Restarting in <b>{count}</b> seconds…
                  </div>

                  <div className="buyRow" style={{ marginTop: 14 }}>
                    <button
                      className="navItem"
                      onClick={() => nav("/", { replace: true })}
                    >
                      Restart now
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
