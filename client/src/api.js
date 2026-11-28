const API = import.meta.env.VITE_API_URL || "http://localhost:5001";

// Sends the saved login token automatically.
export async function api(path, opt = {}) {
  const token = localStorage.getItem("dk-token");
  const r = await fetch(API + "/api" + path, {
    ...opt,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: "Bearer " + token } : {}) },
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(data.error || `Request failed (${r.status})`); e.status = r.status; throw e; }
  return data;
}
