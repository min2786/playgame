/* 최씨네 게임장 API — 가족 계정(가족 코드 + 숫자 비밀번호)과 회원 기록 저장 (Cloudflare D1), 1:1 대전 자동 매칭 (Durable Object) */
import { DurableObject } from "cloudflare:workers";
const DAY = 86400000;
const SESSION_DAYS = 180;
const MAX_PROFILE_BYTES = 60000;
const MAX_PROFILES = 12;

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
});
const err = (code, status, message) => json({ error: code, message }, status);

const enc = new TextEncoder();
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
const randHex = n => hex(crypto.getRandomValues(new Uint8Array(n)));
const sha256 = async s => hex(await crypto.subtle.digest("SHA-256", enc.encode(s)));
async function pinHash(pin, salt) {
  const key = await crypto.subtle.importKey("raw", enc.encode(pin), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: enc.encode(salt), iterations: 10000 }, key, 256);
  return hex(bits);
}
function safeEqual(a, b) {
  if (a.length !== b.length) return false;
  let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

const normCode = c => String(c || "").trim().toLowerCase();
const CODE_RE = /^[a-z0-9가-힣_-]{2,20}$/;
const PIN_RE = /^[0-9]{4,6}$/;
const PID_RE = /^p_[a-z0-9]{4,30}$/;

async function readBody(req, limit = 70000) {
  const len = Number(req.headers.get("content-length") || 0);
  if (len > limit) throw Object.assign(new Error("too big"), { status: 413 });
  const text = await req.text();
  if (text.length > limit) throw Object.assign(new Error("too big"), { status: 413 });
  try { return JSON.parse(text || "{}"); } catch { throw Object.assign(new Error("bad json"), { status: 400 }); }
}

async function newSession(env, familyId) {
  const token = randHex(32), now = Date.now();
  await env.DB.prepare("INSERT INTO sessions (token_hash, family_id, created, expires) VALUES (?, ?, ?, ?)")
    .bind(await sha256(token), familyId, now, now + SESSION_DAYS * DAY).run();
  return token;
}
async function auth(req, env) {
  const h = req.headers.get("authorization") || "";
  const token = h.startsWith("Bearer ") ? h.slice(7).trim() : "";
  if (!/^[0-9a-f]{64}$/.test(token)) return null;
  const row = await env.DB.prepare("SELECT s.family_id AS fid, s.expires, f.code FROM sessions s JOIN families f ON f.id = s.family_id WHERE s.token_hash = ?")
    .bind(await sha256(token)).first();
  if (!row || row.expires < Date.now()) return null;
  return { familyId: row.fid, code: row.code, token };
}

async function api(req, env, url) {
  const path = url.pathname.replace(/\/+$/, "");
  const m = req.method;

  if (path === "/api/health") return json({ ok: true });

  if (path === "/api/family/create" && m === "POST") {
    const b = await readBody(req, 2000);
    const code = normCode(b.code), pin = String(b.pin || "");
    if (!CODE_RE.test(code)) return err("bad_code", 400, "가족 코드는 2~20자의 한글, 영어 소문자, 숫자로 만들어 주세요.");
    if (!PIN_RE.test(pin)) return err("bad_pin", 400, "비밀번호는 숫자 4~6자리로 만들어 주세요.");
    const exists = await env.DB.prepare("SELECT 1 FROM families WHERE code = ?").bind(code).first();
    if (exists) return err("code_taken", 409, "이미 있는 가족 코드예요. 다른 코드를 써 주세요.");
    const id = "f_" + randHex(10), salt = randHex(16);
    await env.DB.prepare("INSERT INTO families (id, code, pin_hash, salt, created) VALUES (?, ?, ?, ?, ?)")
      .bind(id, code, await pinHash(pin, salt), salt, Date.now()).run();
    return json({ token: await newSession(env, id), code });
  }

  if (path === "/api/family/login" && m === "POST") {
    const b = await readBody(req, 2000);
    const code = normCode(b.code), pin = String(b.pin || "");
    if (!CODE_RE.test(code) || !PIN_RE.test(pin)) return err("bad_login", 401, "가족 코드나 비밀번호가 맞지 않아요.");
    const f = await env.DB.prepare("SELECT id, pin_hash, salt, fails, lock_until FROM families WHERE code = ?").bind(code).first();
    if (!f) return err("bad_login", 401, "가족 코드나 비밀번호가 맞지 않아요.");
    const now = Date.now();
    if (f.lock_until > now) return err("locked", 429, `비밀번호를 여러 번 틀려서 잠겼어요. ${Math.ceil((f.lock_until - now) / 60000)}분 뒤에 다시 해 주세요.`);
    if (!safeEqual(await pinHash(pin, f.salt), f.pin_hash)) {
      const fails = f.fails + 1;
      const lock = fails >= 5 ? now + 10 * 60000 : 0;
      await env.DB.prepare("UPDATE families SET fails = ?, lock_until = ? WHERE id = ?").bind(lock ? 0 : fails, lock, f.id).run();
      return err(lock ? "locked" : "bad_login", lock ? 429 : 401, lock ? "비밀번호를 5번 틀려서 10분 동안 잠겼어요." : "가족 코드나 비밀번호가 맞지 않아요.");
    }
    await env.DB.prepare("UPDATE families SET fails = 0, lock_until = 0 WHERE id = ?").bind(f.id).run();
    return json({ token: await newSession(env, f.id), code });
  }

  const me = await auth(req, env);
  if (!me) return err("auth", 401, "다시 로그인해 주세요.");

  if (path === "/api/family/logout" && m === "POST") {
    await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(await sha256(me.token)).run();
    return json({ ok: true });
  }

  if (path === "/api/profiles" && m === "GET") {
    const { results } = await env.DB.prepare("SELECT id, data, updated FROM profiles WHERE family_id = ?").bind(me.familyId).all();
    const profiles = {};
    for (const r of results) { try { profiles[r.id] = JSON.parse(r.data); } catch {} }
    return json({ code: me.code, profiles });
  }

  const pm = path.match(/^\/api\/profiles\/([^/]+)$/);
  if (pm) {
    const id = pm[1];
    if (!PID_RE.test(id)) return err("bad_id", 400, "잘못된 회원 번호예요.");
    if (m === "PUT") {
      const b = await readBody(req, MAX_PROFILE_BYTES + 1000);
      if (!b || typeof b !== "object" || Array.isArray(b) || typeof b.name !== "string" || b.name.length > 20) return err("bad_profile", 400, "회원 정보가 올바르지 않아요.");
      const data = JSON.stringify(b);
      if (data.length > MAX_PROFILE_BYTES) return err("too_big", 413, "기록이 너무 커요.");
      const count = await env.DB.prepare("SELECT COUNT(*) AS n FROM profiles WHERE family_id = ? AND id != ?").bind(me.familyId, id).first();
      if (count.n >= MAX_PROFILES) return err("too_many", 409, `한 가족에 회원은 ${MAX_PROFILES}명까지 만들 수 있어요.`);
      const updated = Number(b.u) || Date.now();
      const prev = await env.DB.prepare("SELECT updated FROM profiles WHERE family_id = ? AND id = ?").bind(me.familyId, id).first();
      if (prev && prev.updated > updated) return json({ ok: true, stale: true });
      await env.DB.prepare("INSERT INTO profiles (family_id, id, data, updated) VALUES (?, ?, ?, ?) ON CONFLICT(family_id, id) DO UPDATE SET data = excluded.data, updated = excluded.updated")
        .bind(me.familyId, id, data, updated).run();
      return json({ ok: true });
    }
    if (m === "DELETE") {
      await env.DB.prepare("DELETE FROM profiles WHERE family_id = ? AND id = ?").bind(me.familyId, id).run();
      return json({ ok: true });
    }
  }
  return err("not_found", 404, "없는 주소예요.");
}

/* ---------- 1:1 대전 ---------- */
const VS_GAMES = ["spot", "tetris", "rhythm", "fly", "mole"];
const AVATARS = ["bear", "rabbit", "cat", "dog", "penguin", "fox", "frog", "chick"];
const cleanName = s => (String(s || "").replace(/[\u0000-\u001f\u007f<>&"'`]/g, "").trim().slice(0, 8)) || "친구";

export class Arena extends DurableObject {
  async fetch(req) {
    if (req.headers.get("Upgrade") !== "websocket") return new Response("websocket only", { status: 426 });
    const url = new URL(req.url);
    const av = url.searchParams.get("av");
    const me = { id: crypto.randomUUID(), name: cleanName(url.searchParams.get("name")), av: AVATARS.includes(av) ? av : "bear", partner: null, done: false };
    const pair = new WebSocketPair();
    const client = pair[0], server = pair[1];
    this.ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
    this.ctx.acceptWebSocket(server, [me.id]);
    server.serializeAttachment(me);
    const wait = this.ctx.getWebSockets().find(ws => {
      if (ws === server) return false;
      const a = ws.deserializeAttachment();
      return a && !a.partner && !a.done;
    });
    if (wait) {
      const o = wait.deserializeAttachment();
      o.partner = me.id; me.partner = o.id;
      wait.serializeAttachment(o); server.serializeAttachment(me);
      const seed = Math.floor(Math.random() * 2147483646) + 1, now = Date.now(), start = now + 4500;
      try { wait.send(JSON.stringify({ type: "match", seed, side: 0, start, now, opp: { name: me.name, av: me.av } })); } catch (e) {}
      try { server.send(JSON.stringify({ type: "match", seed, side: 1, start, now, opp: { name: o.name, av: o.av } })); } catch (e) {}
    } else {
      try { server.send(JSON.stringify({ type: "waiting" })); } catch (e) {}
    }
    return new Response(null, { status: 101, webSocket: client });
  }
  partnerOf(ws) {
    const a = ws.deserializeAttachment();
    if (!a || !a.partner) return null;
    return this.ctx.getWebSockets(a.partner)[0] || null;
  }
  webSocketMessage(ws, msg) {
    if (typeof msg !== "string" || msg.length > 4096) return;
    const p = this.partnerOf(ws);
    if (p) { try { p.send(msg); } catch (e) {} }
  }
  leave(ws) {
    const a = ws.deserializeAttachment();
    const p = this.partnerOf(ws);
    if (p) {
      try { p.send(JSON.stringify({ type: "left" })); } catch (e) {}
      const pa = p.deserializeAttachment(); pa.partner = null; pa.done = true; p.serializeAttachment(pa);
    }
    if (a) { a.partner = null; a.done = true; try { ws.serializeAttachment(a); } catch (e) {} }
  }
  webSocketClose(ws, code) { this.leave(ws); try { ws.close(code === 1005 ? 1000 : code, "bye"); } catch (e) {} }
  webSocketError(ws) { this.leave(ws); }
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (!url.pathname.startsWith("/api/")) return new Response("Not found", { status: 404 });
    if (url.pathname === "/api/vs") {
      const game = url.searchParams.get("game");
      if (!VS_GAMES.includes(game)) return err("bad_game", 400, "대전할 수 없는 게임이에요.");
      if (req.headers.get("Upgrade") !== "websocket") return err("websocket", 426, "웹소켓 연결이 필요해요.");
      return env.ARENA.get(env.ARENA.idFromName("arena-" + game)).fetch(req);
    }
    try {
      return await api(req, env, url);
    } catch (e) {
      if (e && e.status) return err("bad_request", e.status, "요청을 처리할 수 없어요.");
      console.error(e);
      return err("server", 500, "잠깐 문제가 생겼어요. 조금 뒤에 다시 해 주세요.");
    }
  },
};
