const API_BASE = "/api";

function toText(x) {
  if (x == null) return "";
  if (typeof x === "string") return x;
  try {
    return JSON.stringify(x);
  } catch {
    return String(x);
  }
}

export async function apiRequest(path, options = {}) {
  const method = options.method || "GET";
  const body = options.body;
  const token = options.token;

  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = "Bearer " + token;

  const res = await fetch(API_BASE + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  let data = null;

  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!res.ok) {
    let detail = "";
    if (typeof data === "string") detail = data;
    else if (data && typeof data === "object") {
      if (typeof data.detail === "string") detail = data.detail;
      else if (data.detail != null) detail = toText(data.detail);
      else detail = toText(data);
    } else {
      detail = toText(data);
    }

    const msg = (detail || "").trim() || "Request failed";
    throw new Error(res.status + " " + res.statusText + ": " + msg);
  }

  return data;
}
