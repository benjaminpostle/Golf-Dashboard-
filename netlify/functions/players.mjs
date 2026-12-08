// Postle Engine player accounts: each player signs in with a username and password,
// and their data is stored under their own name. It never touches /api/data (Benny's data).
//
// POST /api/player/login  {username, password}            -> {token, username}
// GET  /api/player/data   Authorization: Bearer <token>   -> that player's saved data
// PUT  /api/player/data   Authorization: Bearer <token>   -> replace it (the app merges before saving)
// POST /api/player/admin  x-sync-key: <SYNC_KEY>           {action:'create'|'reset'|'delete'|'list', username, password}
//
// Accounts are only made by the owner (with the sync key), so nobody can sign themselves up.
import { getStore } from "@netlify/blobs";
import { scryptSync, randomBytes, timingSafeEqual, createHmac, createHash } from "node:crypto";

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });

const env = (k) => (globalThis.Netlify?.env.get(k)) || process.env[k];
const NAME_RE = /^[a-z0-9_-]{3,30}$/;
const TOKEN_DAYS = 180;
const MAX_FAILS = 8, LOCK_MIN = 15;

const b64u = (buf) => Buffer.from(buf).toString("base64url");
const hashPw = (pw, salt) => scryptSync(pw, salt, 64);
const tokenSecret = (syncKey) => createHash("sha256").update("postle-player-token|" + syncKey).digest();

function makeToken(username, ver, secret) {
  const body = b64u(JSON.stringify({ u: username, v: ver, exp: Date.now() + TOKEN_DAYS * 864e5 }));
  const sig = b64u(createHmac("sha256", secret).update(body).digest());
  return body + "." + sig;
}
function readToken(tok, secret) {
  if (!tok || typeof tok !== "string" || !tok.includes(".")) return null;
  const [body, sig] = tok.split(".");
  const want = createHmac("sha256", secret).update(body).digest();
  let got;
  try { got = Buffer.from(sig, "base64url"); } catch { return null; }
  if (got.length !== want.length || !timingSafeEqual(got, want)) return null;
  try {
    const p = JSON.parse(Buffer.from(body, "base64url").toString());
    if (!p.u || !NAME_RE.test(p.u) || !(p.exp > Date.now())) return null;
    return { u: p.u, v: p.v };
  } catch { return null; }
}

export default async (req) => {
  const syncKey = env("SYNC_KEY");
  if (!syncKey) return json({ error: "SYNC_KEY is not set in Netlify" }, 500);
  const secret = tokenSecret(syncKey);
  const store = getStore({ name: "postle-players", consistency: "strong" });
  const path = new URL(req.url).pathname.replace(/\/+$/, "");

  // ---- owner admin: create, reset, delete and list player accounts ----
  if (path.endsWith("/admin")) {
    if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
    if (req.headers.get("x-sync-key") !== syncKey) return json({ error: "Only the owner can manage players" }, 401);
    let b; try { b = await req.json(); } catch { return json({ error: "Bad JSON" }, 400); }
    const action = b && b.action;
    if (action === "list") {
      const { blobs } = await store.list({ prefix: "u/" });
      return json({ players: blobs.map((x) => x.key.slice(2)) });
    }
    const username = String((b && b.username) || "").trim().toLowerCase();
    if (!NAME_RE.test(username)) return json({ error: "Username: 3 to 30 letters, numbers, - or _" }, 400);
    const existing = await store.get("u/" + username, { type: "json" });
    if (action === "delete") {
      if (!existing) return json({ error: "No such player" }, 404);
      await store.delete("u/" + username);
      return json({ ok: true, deleted: username, note: "Their data is kept. Create the account again to restore access." });
    }
    if (action === "create" || action === "reset") {
      const password = String((b && b.password) || "");
      if (password.length < 8) return json({ error: "Password must be at least 8 characters" }, 400);
      if (action === "create" && existing) return json({ error: "That username is taken" }, 409);
      if (action === "reset" && !existing) return json({ error: "No such player" }, 404);
      const salt = randomBytes(16);
      await store.setJSON("u/" + username, {
        salt: b64u(salt), hash: b64u(hashPw(password, salt)),
        ver: b64u(randomBytes(9)), // a new password signs out every device
        created: existing ? existing.created : new Date().toISOString(), updated: new Date().toISOString(),
      });
      await store.delete("f/" + username);
      return json({ ok: true, username });
    }
    return json({ error: "Unknown action" }, 400);
  }

  // ---- sign in ----
  if (path.endsWith("/login")) {
    if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
    let b; try { b = await req.json(); } catch { return json({ error: "Bad JSON" }, 400); }
    const username = String((b && b.username) || "").trim().toLowerCase();
    const password = String((b && b.password) || "");
    const bad = () => json({ error: "Wrong username or password" }, 401);
    if (!NAME_RE.test(username) || !password) return bad();
    const fails = (await store.get("f/" + username, { type: "json" })) || { n: 0, until: 0 };
    if (fails.until > Date.now()) return json({ error: `Too many tries. Wait ${LOCK_MIN} minutes.` }, 429);
    const u = await store.get("u/" + username, { type: "json" });
    let ok = false;
    if (u) {
      const want = Buffer.from(u.hash, "base64url");
      const got = hashPw(password, Buffer.from(u.salt, "base64url"));
      ok = got.length === want.length && timingSafeEqual(got, want);
    }
    if (!ok) {
      const n = (fails.n || 0) + 1;
      await store.setJSON("f/" + username, n >= MAX_FAILS ? { n: 0, until: Date.now() + LOCK_MIN * 6e4 } : { n, until: 0 });
      return bad();
    }
    if (fails.n) await store.delete("f/" + username);
    return json({ token: makeToken(username, u.ver, secret), username });
  }

  // ---- a player's own data ----
  if (path.endsWith("/data")) {
    const auth = req.headers.get("authorization") || "";
    const t = readToken(auth.replace(/^Bearer\s+/i, ""), secret);
    if (!t) return json({ error: "Signed out. Sign in again." }, 401);
    const username = t.u, acct = await store.get("u/" + username, { type: "json" });
    if (!acct) return json({ error: "This account no longer exists" }, 401);
    if (acct.ver !== t.v) return json({ error: "Password changed. Sign in again." }, 401);
    if (req.method === "GET") {
      const data = await store.get("d/" + username, { type: "json" });
      return json(data || { v: 1, keys: {} });
    }
    if (req.method === "PUT") {
      let body; try { body = await req.json(); } catch { return json({ error: "Bad JSON" }, 400); }
      if (!body || typeof body.keys !== "object") return json({ error: "Bad data" }, 400);
      body.updated = new Date().toISOString();
      await store.setJSON("d/" + username, body);
      await store.setJSON("b/" + username + "/" + body.updated.slice(0, 10), body); // one backup per day
      return json({ ok: true, updated: body.updated });
    }
    return json({ error: "Method not allowed" }, 405);
  }

  return json({ error: "Not found" }, 404);
};

export const config = { path: ["/api/player/login", "/api/player/data", "/api/player/admin"] };
