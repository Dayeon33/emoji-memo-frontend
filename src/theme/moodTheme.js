// frontend/src/theme/moodTheme.js
export const MOODS = {
  cool: {
    key: "cool",
    label: "😎",
    name: "cool",
    vars: {
      "--bg": "#f6f7f8",
      "--panel": "#ffffff",
      "--panel2": "#f3f5f6",
      "--line": "#cfd5d8",
      "--shadow": "rgba(0,0,0,0.10)",
      "--text": "#101316",
      "--muted": "#525c62",
      "--accent": "#1d7a45",
      "--heroA": "#e8f3ee",
      "--heroB": "#ffffff",
      "--radius": "10px",
      "--font":
        'ui-sans-serif, system-ui, -apple-system, "SF Pro Display", "Helvetica Neue", Arial, sans-serif',
      "--mono":
        'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
    },
  },

  love: {
    key: "love",
    label: "❤️",
    name: "love",
    vars: {
      "--bg": "#fff1f6",
      "--panel": "#ffffff",
      "--panel2": "#fff8fb",
      "--line": "#ffb6cf",
      "--shadow": "rgba(255, 66, 140, 0.18)",
      "--text": "#2b1622",
      "--muted": "#6f3a54",
      "--accent": "#ff4a91",
      "--heroA": "#ffe3f0",
      "--heroB": "#fff7cc",
      "--radius": "18px",
      "--font":
        '"Comic Sans MS", "Comic Neue", ui-rounded, system-ui, -apple-system, "SF Pro Rounded", "Helvetica Neue", Arial, sans-serif',
      "--mono":
        'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
    },
  },

  sleepy: {
    key: "sleepy",
    label: "😴",
    name: "sleepy",
    vars: {
      /**
       * Key idea:
       * - Panels are light/gray → text should be DARK to be readable there.
       * - Outside/background is dark → body text will be overridden in CSS to be LIGHT.
       */
      "--bg": "#151626",
      "--panel": "rgba(255,255,255,0.92)",
      "--panel2": "rgba(255,255,255,0.84)",
      "--line": "rgba(255,255,255,0.40)",
      "--shadow": "rgba(0,0,0,0.38)",

      // ✅ panel text should be dark
      "--text": "#0e1020",
      "--muted": "#2a2f55",

      "--accent": "#a7a3ff",
      "--heroA": "rgba(167, 163, 255, 0.24)",
      "--heroB": "rgba(255,255,255,0.14)",
      "--radius": "16px",

      // softer font feel
      "--font":
        '"Trebuchet MS", "Verdana", "Helvetica Neue", Arial, system-ui, sans-serif',
      "--mono":
        'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
    },
  },
};

export function applyMoodToRoot(moodKey) {
  const mood = MOODS[moodKey] ?? MOODS.cool;
  const root = document.documentElement;

  root.dataset.mood = mood.key;

  Object.entries(mood.vars).forEach(([k, v]) => root.style.setProperty(k, v));

  localStorage.setItem("emoji_mood", mood.key);
  return mood.key;
}

export function getSavedMood() {
  return localStorage.getItem("emoji_mood");
}
