// Read-only share link for the owner's dashboard.
// POST   /api/share            (x-sync-key)  -> make a new link token (old links stop working)
// GET    /api/share            (x-sync-key)  -> { on, token, created }
// DELETE /api/share            (x-sync-key)  -> stop sharing
// GET    /api/share?t=TOKEN    (anyone with the link) -> the synced data, read only
import { getStore } from "@netlify/blobs";

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
const newToken = () => {
  const a = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  const b = crypto.getRandomValues(new Uint8Array(24));
  return Array.from(b, (x) => a[x % a.length]).join("");
};
const SHARE_KEYS = ["pe_rounds_v1", "pe_practice_v1", "pe_wedges_v1", "pe_hcp", "postle_layouts_v1", "pe_deleted_v1", "pe_trackman_v1"];

export default async (req) => {
  const store = getStore({ name: "postle", consistency: "strong" });
  const url = new URL(req.url);
  const t = url.searchParams.get("t");

  if (req.method === "GET" && t) {
    const s = await store.get("share", { type: "json" });
    if (!s || !s.token || s.token !== t) return json({ error: "This link has been turned off" }, 404);
    const data = (await store.get("data", { type: "json" })) || { keys: {} };
    const keys = {};
    SHARE_KEYS.forEach((k) => { if (data.keys && data.keys[k]) keys[k] = { d: data.keys[k].d }; });
    return json({ v: 1, keys, updated: data.updated || null });
  }

  const secret = (globalThis.Netlify?.env.get("SYNC_KEY")) || process.env.SYNC_KEY;
  if (!secret || req.headers.get("x-sync-key") !== secret) return json({ error: "Only the owner can manage sharing" }, 401);

  if (req.method === "GET") {
    const s = await store.get("share", { type: "json" });
    return json(s && s.token ? { on: true, token: s.token, created: s.created } : { on: false });
  }
  if (req.method === "POST") {
    const s = { token: newToken(), created: new Date().toISOString() };
    await store.setJSON("share", s);
    return json({ on: true, ...s });
  }
  if (req.method === "DELETE") {
    await store.delete("share");
    return json({ on: false });
  }
  return json({ error: "Method not allowed" }, 405);
};

export const config = { path: "/api/share" };
