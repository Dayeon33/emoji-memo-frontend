import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "../lib/api";
import { EP } from "../lib/endpoints";
import { clearSession, loadSession, saveSession } from "../lib/session";
import { getSavedMood } from "../theme/moodTheme";

// ✅ 포인트 컬러 = EMOJI Memo 헤더 색과 동일하게(--accent) 사용
function pickOkColor() {
  return "var(--accent)";
}

export default function AuthStatus() {
  const moodKey = getSavedMood() || "cool";
  void moodKey; // (moodKey는 유지. 혹시 다른 데서 쓰게 되면 대비)

  const okColor = pickOkColor();

  const [session, setSession] = useState(() => loadSession());
  const token = session?.access_token || session?.token || null;

  const [me, setMe] = useState(null);
  const [loadingMe, setLoadingMe] = useState(false);

  const [panel, setPanel] = useState(null); // "login" | "register" | null
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const isAuthed = useMemo(() => Boolean(token), [token]);

  useEffect(() => {
    let alive = true;

    async function fetchMe() {
      if (!token) {
        setMe(null);
        return;
      }
      setLoadingMe(true);
      try {
        const data = await apiRequest(EP.me, { token });
        if (!alive) return;
        setMe(data);
      } catch {
        if (!alive) return;
        setMe(null);
      } finally {
        if (!alive) return;
        setLoadingMe(false);
      }
    }

    fetchMe();
    return () => {
      alive = false;
    };
  }, [token]);

  const resetForm = () => {
    setEmail("");
    setPassword("");
    setErr("");
  };

  const openLogin = () => {
    setPanel("login");
    resetForm();
  };

  const openRegister = () => {
    setPanel("register");
    resetForm();
  };

  const closePanel = () => {
    setPanel(null);
    resetForm();
  };

  const logout = () => {
    clearSession();
    setSession(null);
    setMe(null);
    closePanel();
  };

  const submit = async () => {
    setBusy(true);
    setErr("");

    const cleanEmail = String(email || "").trim();
    const cleanPw = String(password || "");

    if (!cleanEmail || !cleanPw) {
      setErr("Please enter email and password.");
      setBusy(false);
      return;
    }

    try {
      if (panel === "register") {
        await apiRequest(EP.register, {
          method: "POST",
          body: { email: cleanEmail, password: cleanPw },
        });
        setPanel("login");
      }

      const data = await apiRequest(EP.login, {
        method: "POST",
        body: { email: cleanEmail, password: cleanPw },
      });

      const accessToken =
        data?.access_token || data?.token || data?.jwt || data?.accessToken || null;

      if (!accessToken) {
        throw new Error("Login succeeded but token was missing in response.");
      }

      const next = {
        ...(typeof data === "object" && data ? data : {}),
        access_token: accessToken,
      };
      saveSession(next);
      setSession(next);
      closePanel();
    } catch (e) {
      setErr(String(e?.message || e));
    } finally {
      setBusy(false);
    }
  };

  // ✅ 로그인 완료 시 박스 강조(헤더와 같은 포인트 컬러)
  const wrapStyle = {
    marginTop: 10,
    padding: 10,
    borderRadius: 12,
    border: isAuthed ? "2px solid var(--accent)" : "1px dashed rgba(0,0,0,0.35)",
    background: isAuthed
      ? "linear-gradient(180deg, rgba(255,255,255,0.88), rgba(255,255,255,0.65))"
      : "transparent",
    boxShadow: isAuthed
      ? "0 14px 30px var(--shadow)"
      : "none",
  };

  return (
    <div style={wrapStyle}>
      {!isAuthed ? (
        <>
          <div style={{ fontSize: 12, fontWeight: 800, opacity: 0.9 }}>
            Status: Not signed in
          </div>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
            <button
              type="button"
              onClick={openLogin}
              style={{
                background: "transparent",
                border: "1px solid rgba(0,0,0,0.25)",
                borderRadius: 10,
                padding: "6px 10px",
                fontWeight: 900,
                cursor: "inherit",
              }}
            >
              Log in
            </button>
            <button
              type="button"
              onClick={openRegister}
              style={{
                background: "transparent",
                border: "1px solid rgba(0,0,0,0.25)",
                borderRadius: 10,
                padding: "6px 10px",
                fontWeight: 900,
                cursor: "inherit",
              }}
            >
              Sign up
            </button>
          </div>

          {panel && (
            <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 8 }}>
              <div style={{ fontSize: 12, fontWeight: 900 }}>
                {panel === "login" ? "Log in" : "Sign up"}
              </div>

              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email"
                autoComplete="email"
                style={{
                  padding: "8px 10px",
                  borderRadius: 10,
                  border: "1px solid rgba(0,0,0,0.25)",
                  background: "transparent",
                  fontWeight: 700,
                }}
              />
              <input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="password"
                type="password"
                autoComplete={panel === "login" ? "current-password" : "new-password"}
                style={{
                  padding: "8px 10px",
                  borderRadius: 10,
                  border: "1px solid rgba(0,0,0,0.25)",
                  background: "transparent",
                  fontWeight: 700,
                }}
              />

              {err ? (
                <div style={{ fontSize: 12, fontWeight: 800, opacity: 0.9 }}>
                  ⚠️ {err}
                </div>
              ) : null}

              <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                <button
                  type="button"
                  onClick={submit}
                  disabled={busy}
                  style={{
                    background: "transparent",
                    border: "1px solid rgba(0,0,0,0.25)",
                    borderRadius: 10,
                    padding: "6px 10px",
                    fontWeight: 900,
                    color: okColor,
                    opacity: busy ? 0.6 : 1,
                    cursor: "inherit",
                  }}
                >
                  {busy ? "Working…" : "OK"}
                </button>

                <button
                  type="button"
                  onClick={closePanel}
                  disabled={busy}
                  style={{
                    background: "transparent",
                    border: "none",
                    padding: 0,
                    fontWeight: 900,
                    opacity: busy ? 0.6 : 1,
                    cursor: "inherit",
                  }}
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </>
      ) : (
        <>
          <div style={{ fontSize: 12, fontWeight: 800, opacity: 0.95 }}>
            Status:{" "}
            <span style={{ fontWeight: 900 }}>
              {loadingMe ? "Signed in" : me?.email || "Signed in"}
            </span>
          </div>

          <button
            type="button"
            onClick={logout}
            style={{
              marginTop: 8,
              background: "transparent",
              border: "1px solid rgba(0,0,0,0.25)",
              borderRadius: 10,
              padding: "6px 10px",
              fontWeight: 900,
              cursor: "inherit",
              width: "fit-content",
            }}
          >
            Log out
          </button>
        </>
      )}
    </div>
  );
}
