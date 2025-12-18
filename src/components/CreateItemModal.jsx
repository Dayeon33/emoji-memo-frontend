import { useMemo, useRef, useState } from "react";
import { addUserItem } from "../lib/userItems";
import { getSavedMood } from "../theme/moodTheme";

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result || ""));
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}

const DEFAULT_AVATARS = [
  {
    key: "default1",
    label: "Default A",
    url: "https://api.dicebear.com/7.x/thumbs/svg?seed=emoji-memo-a",
  },
  {
    key: "default2",
    label: "Default B",
    url: "https://api.dicebear.com/7.x/thumbs/svg?seed=emoji-memo-b",
  },
  {
    key: "default3",
    label: "Default C",
    url: "https://api.dicebear.com/7.x/thumbs/svg?seed=emoji-memo-c",
  },
];

// ✅ 키워드 기반 emoji 자동 지정
function inferEmojiFromText(text) {
  const t = String(text || "").toLowerCase();

  const rules = [
    { keys: ["walkman", "cassette", "tape"], emoji: "📼" },
    { keys: ["cd", "discman", "portable cd"], emoji: "💿" },
    { keys: ["headphone", "headphones", "earphone"], emoji: "🎧" },
    { keys: ["camera", "olympus", "mju", "film"], emoji: "📷" },
    { keys: ["scarf", "knit", "wool"], emoji: "🧣" },
    { keys: ["clock", "alarm"], emoji: "⏰" },
    { keys: ["postcard", "travel", "trip"], emoji: "💌" },
    { keys: ["book", "novel"], emoji: "📚" },
    { keys: ["bag", "tote", "pouch"], emoji: "👜" },
    { keys: ["watch"], emoji: "⌚" },
    { keys: ["phone", "iphone", "android"], emoji: "📱" },
  ];

  for (const r of rules) {
    if (r.keys.some((k) => t.includes(k))) return r.emoji;
  }
  return "✨";
}

export default function CreateItemModal({ open, onClose, onCreated }) {
  const moodKey = getSavedMood() || "cool";

  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const [title, setTitle] = useState("");
  const [priceJPY, setPriceJPY] = useState("4200");

  const [sellerNickname, setSellerNickname] = useState("soft-souvenir");
  const [sellerNote, setSellerNote] = useState("");

  const [size, setSize] = useState("Handheld");
  const [condition, setCondition] = useState("Good");
  const [infoText, setInfoText] = useState(
    "New listing\nPlayback tested\nMinor surface wear"
  );

  const [imageDataUrl, setImageDataUrl] = useState("");
  const [avatarMode, setAvatarMode] = useState("default"); // "default" | "upload"
  const [avatarDefault, setAvatarDefault] = useState(
    DEFAULT_AVATARS[0]?.url || ""
  );
  const [avatarDataUrl, setAvatarDataUrl] = useState("");

  const imgInputRef = useRef(null);
  const avatarInputRef = useRef(null);

  const infoLines = useMemo(() => {
    return String(infoText || "")
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 10);
  }, [infoText]);

  // ✅ 입력 내용으로 미리보기 emoji 계산
  const inferredEmoji = useMemo(() => {
    return inferEmojiFromText(`${title}\n${sellerNote}\n${infoText}`);
  }, [title, sellerNote, infoText]);

  const close = () => {
    setErr("");
    onClose?.();
  };

  const onDropMainImage = async (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setErr("Please drop an image file.");
      return;
    }
    try {
      setErr("");
      const url = await readFileAsDataUrl(file);
      setImageDataUrl(url);
    } catch {
      setErr("Failed to read image.");
    }
  };

  const onDropAvatar = async (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setErr("Please drop an image file.");
      return;
    }
    try {
      setErr("");
      const url = await readFileAsDataUrl(file);
      setAvatarDataUrl(url);
      setAvatarMode("upload");
    } catch {
      setErr("Failed to read avatar.");
    }
  };

  const submit = async () => {
    setBusy(true);
    setErr("");

    const cleanTitle = String(title || "").trim();
    if (!cleanTitle) {
      setErr("Please enter a title.");
      setBusy(false);
      return;
    }
    if (!imageDataUrl) {
      setErr("Please add a product photo.");
      setBusy(false);
      return;
    }

    const price = Number(String(priceJPY || "").replace(/[^\d]/g, "")) || 0;

    const avatarUrl =
      avatarMode === "upload" ? avatarDataUrl || avatarDefault : avatarDefault;

    const newItem = {
      id: `u-${Date.now()}`,
      emoji: inferredEmoji, // ✅ 자동 지정
      title: cleanTitle,
      by: moodKey,
      imageUrl: imageDataUrl,

      sellerNickname:
        String(sellerNickname || "soft-souvenir").trim() || "soft-souvenir",
      sellerAvatarUrl: avatarUrl,
      sellerNote: String(sellerNote || "").trim() || "—",

      priceJPY: price,

      size: String(size || "").trim() || "—",
      condition: String(condition || "").trim() || "—",
      shipping: "Free if you pay",
      returns: "No returns",
      info: infoLines.length ? infoLines : ["—"],
    };

    try {
      addUserItem(newItem);
      onCreated?.(newItem);
      close();

      setTitle("");
      setSellerNote("");
      setImageDataUrl("");
      setAvatarDataUrl("");
      setAvatarMode("default");
      setInfoText("New listing\nPlayback tested\nMinor surface wear");
    } catch (e) {
      setErr(String(e?.message || e));
    } finally {
      setBusy(false);
    }
  };

  if (!open) return null;

  return (
    <div className="createOverlay" onClick={close} role="presentation">
      <div
        className="createModal"
        onClick={(e) => e.stopPropagation()}
        role="presentation"
      >
        <div className="createHeader">
          <div className="createTitle">
            Share your item{" "}
            <span style={{ opacity: 0.9 }}>({inferredEmoji})</span>
          </div>
          <button className="createX" type="button" onClick={close}>
            ×
          </button>
        </div>

        {err ? <div className="createErr">⚠️ {err}</div> : null}

        <div className="createGrid">
          <div>
            <div className="createLabel">1) Product photo</div>

            <div
              className="dropZone"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const f = e.dataTransfer.files?.[0];
                onDropMainImage(f);
              }}
              onClick={() => imgInputRef.current?.click()}
              role="button"
              tabIndex={0}
            >
              {imageDataUrl ? (
                <img className="dropPreview" src={imageDataUrl} alt="preview" />
              ) : (
                <div className="dropHint">
                  Drag & drop an image here
                  <br />
                  <span className="dropHintSmall">or click to upload</span>
                </div>
              )}
            </div>

            <input
              ref={imgInputRef}
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={(e) => onDropMainImage(e.target.files?.[0])}
            />
          </div>

          <div>
            <div className="createLabel">2) Basics</div>

            <div className="createRow">
              <input
                className="createInput"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Item title (e.g., Portable CD Player)"
              />
            </div>

            <div className="createRow">
              <input
                className="createInput"
                value={priceJPY}
                onChange={(e) => setPriceJPY(e.target.value)}
                placeholder="price (JPY)"
              />
            </div>

            <div className="createRow">
              <input
                className="createInput"
                value={sellerNickname}
                onChange={(e) => setSellerNickname(e.target.value)}
                placeholder="Seller nickname"
              />
            </div>

            <div className="createRow">
              <textarea
                className="createTextarea"
                value={sellerNote}
                onChange={(e) => setSellerNote(e.target.value)}
                placeholder="Seller’s note"
                rows={3}
              />
            </div>

            <div className="createLabel" style={{ marginTop: 10 }}>
              3) Profile photo
            </div>

            <div className="avatarPick">
              <label className="avatarRadio">
                <input
                  type="radio"
                  name="avatarMode"
                  checked={avatarMode === "default"}
                  onChange={() => setAvatarMode("default")}
                />
                Use default
              </label>
              <label className="avatarRadio">
                <input
                  type="radio"
                  name="avatarMode"
                  checked={avatarMode === "upload"}
                  onChange={() => setAvatarMode("upload")}
                />
                Upload
              </label>
            </div>

            {avatarMode === "default" ? (
              <div className="avatarDefaults">
                {DEFAULT_AVATARS.map((a) => (
                  <button
                    key={a.key}
                    type="button"
                    className={
                      "avatarChoice" + (avatarDefault === a.url ? " isOn" : "")
                    }
                    onClick={() => setAvatarDefault(a.url)}
                  >
                    <img className="avatarThumb" src={a.url} alt={a.label} />
                    <div className="avatarLabel">{a.label}</div>
                  </button>
                ))}
              </div>
            ) : (
              <>
                <div
                  className="dropZone avatarZone"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const f = e.dataTransfer.files?.[0];
                    onDropAvatar(f);
                  }}
                  onClick={() => avatarInputRef.current?.click()}
                  role="button"
                  tabIndex={0}
                >
                  {avatarDataUrl ? (
                    <img
                      className="dropPreview avatarPreview"
                      src={avatarDataUrl}
                      alt="avatar"
                    />
                  ) : (
                    <div className="dropHint">
                      Drag & drop avatar
                      <br />
                      <span className="dropHintSmall">or click to upload</span>
                    </div>
                  )}
                </div>

                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/*"
                  style={{ display: "none" }}
                  onChange={(e) => onDropAvatar(e.target.files?.[0])}
                />
              </>
            )}

            <div className="createLabel" style={{ marginTop: 10 }}>
              4) Details
            </div>

            <div className="createRow2">
              <input
                className="createInput"
                value={size}
                onChange={(e) => setSize(e.target.value)}
                placeholder="Size"
              />
              <input
                className="createInput"
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
                placeholder="Condition"
              />
            </div>

            <div className="createRow">
              <textarea
                className="createTextarea"
                value={infoText}
                onChange={(e) => setInfoText(e.target.value)}
                placeholder={
                  "Info (one per line)\nExample:\nPortable CD player\nPlayback tested\nMinor surface wear"
                }
                rows={4}
              />
            </div>

            <div className="createActions">
              <button
                className="createBtn"
                type="button"
                onClick={submit}
                disabled={busy}
              >
                {busy ? "Saving…" : "Publish"}
              </button>
              <button
                className="createGhost"
                type="button"
                onClick={close}
                disabled={busy}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
