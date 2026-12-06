var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/worker.js
import { DurableObject } from "cloudflare:workers";
var DAY = 864e5;
var SESSION_DAYS = 180;
var MAX_PROFILE_BYTES = 6e4;
var MAX_PROFILES = 12;
var json = /* @__PURE__ */ __name((body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
}), "json");
var err = /* @__PURE__ */ __name((code, status, message) => json({ error: code, message }, status), "err");
var enc = new TextEncoder();
var hex = /* @__PURE__ */ __name((buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join(""), "hex");
var randHex = /* @__PURE__ */ __name((n) => hex(crypto.getRandomValues(new Uint8Array(n))), "randHex");
var sha256 = /* @__PURE__ */ __name(async (s) => hex(await crypto.subtle.digest("SHA-256", enc.encode(s))), "sha256");
async function pinHash(pin, salt) {
  const key = await crypto.subtle.importKey("raw", enc.encode(pin), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: enc.encode(salt), iterations: 1e4 }, key, 256);
  return hex(bits);
}
__name(pinHash, "pinHash");
function safeEqual(a, b) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
__name(safeEqual, "safeEqual");
var normCode = /* @__PURE__ */ __name((c) => String(c || "").trim().toLowerCase(), "normCode");
var CODE_RE = /^[a-z0-9가-힣_-]{2,20}$/;
var PIN_RE = /^[0-9]{4,6}$/;
var PID_RE = /^p_[a-z0-9]{4,30}$/;
async function readBody(req, limit = 7e4) {
  const len = Number(req.headers.get("content-length") || 0);
  if (len > limit) throw Object.assign(new Error("too big"), { status: 413 });
  const text = await req.text();
  if (text.length > limit) throw Object.assign(new Error("too big"), { status: 413 });
  try {
    return JSON.parse(text || "{}");
  } catch {
    throw Object.assign(new Error("bad json"), { status: 400 });
  }
}
__name(readBody, "readBody");
async function newSession(env, familyId) {
  const token = randHex(32), now = Date.now();
  await env.DB.prepare("INSERT INTO sessions (token_hash, family_id, created, expires) VALUES (?, ?, ?, ?)").bind(await sha256(token), familyId, now, now + SESSION_DAYS * DAY).run();
  return token;
}
__name(newSession, "newSession");
async function auth(req, env) {
  const h = req.headers.get("authorization") || "";
  const token = h.startsWith("Bearer ") ? h.slice(7).trim() : "";
  if (!/^[0-9a-f]{64}$/.test(token)) return null;
  const row = await env.DB.prepare("SELECT s.family_id AS fid, s.expires, f.code FROM sessions s JOIN families f ON f.id = s.family_id WHERE s.token_hash = ?").bind(await sha256(token)).first();
  if (!row || row.expires < Date.now()) return null;
  return { familyId: row.fid, code: row.code, token };
}
__name(auth, "auth");
async function api(req, env, url) {
  const path = url.pathname.replace(/\/+$/, "");
  const m = req.method;
  if (path === "/api/health") return json({ ok: true });
  if (path === "/api/family/create" && m === "POST") {
    const b = await readBody(req, 2e3);
    const code = normCode(b.code), pin = String(b.pin || "");
    if (!CODE_RE.test(code)) return err("bad_code", 400, "\uAC00\uC871 \uCF54\uB4DC\uB294 2~20\uC790\uC758 \uD55C\uAE00, \uC601\uC5B4 \uC18C\uBB38\uC790, \uC22B\uC790\uB85C \uB9CC\uB4E4\uC5B4 \uC8FC\uC138\uC694.");
    if (!PIN_RE.test(pin)) return err("bad_pin", 400, "\uBE44\uBC00\uBC88\uD638\uB294 \uC22B\uC790 4~6\uC790\uB9AC\uB85C \uB9CC\uB4E4\uC5B4 \uC8FC\uC138\uC694.");
    const exists = await env.DB.prepare("SELECT 1 FROM families WHERE code = ?").bind(code).first();
    if (exists) return err("code_taken", 409, "\uC774\uBBF8 \uC788\uB294 \uAC00\uC871 \uCF54\uB4DC\uC608\uC694. \uB2E4\uB978 \uCF54\uB4DC\uB97C \uC368 \uC8FC\uC138\uC694.");
    const id = "f_" + randHex(10), salt = randHex(16);
    await env.DB.prepare("INSERT INTO families (id, code, pin_hash, salt, created) VALUES (?, ?, ?, ?, ?)").bind(id, code, await pinHash(pin, salt), salt, Date.now()).run();
    return json({ token: await newSession(env, id), code });
  }
  if (path === "/api/family/login" && m === "POST") {
    const b = await readBody(req, 2e3);
    const code = normCode(b.code), pin = String(b.pin || "");
    if (!CODE_RE.test(code) || !PIN_RE.test(pin)) return err("bad_login", 401, "\uAC00\uC871 \uCF54\uB4DC\uB098 \uBE44\uBC00\uBC88\uD638\uAC00 \uB9DE\uC9C0 \uC54A\uC544\uC694.");
    const f = await env.DB.prepare("SELECT id, pin_hash, salt, fails, lock_until FROM families WHERE code = ?").bind(code).first();
    if (!f) return err("bad_login", 401, "\uAC00\uC871 \uCF54\uB4DC\uB098 \uBE44\uBC00\uBC88\uD638\uAC00 \uB9DE\uC9C0 \uC54A\uC544\uC694.");
    const now = Date.now();
    if (f.lock_until > now) return err("locked", 429, `\uBE44\uBC00\uBC88\uD638\uB97C \uC5EC\uB7EC \uBC88 \uD2C0\uB824\uC11C \uC7A0\uACBC\uC5B4\uC694. ${Math.ceil((f.lock_until - now) / 6e4)}\uBD84 \uB4A4\uC5D0 \uB2E4\uC2DC \uD574 \uC8FC\uC138\uC694.`);
    if (!safeEqual(await pinHash(pin, f.salt), f.pin_hash)) {
      const fails = f.fails + 1;
      const lock = fails >= 5 ? now + 10 * 6e4 : 0;
      await env.DB.prepare("UPDATE families SET fails = ?, lock_until = ? WHERE id = ?").bind(lock ? 0 : fails, lock, f.id).run();
      return err(lock ? "locked" : "bad_login", lock ? 429 : 401, lock ? "\uBE44\uBC00\uBC88\uD638\uB97C 5\uBC88 \uD2C0\uB824\uC11C 10\uBD84 \uB3D9\uC548 \uC7A0\uACBC\uC5B4\uC694." : "\uAC00\uC871 \uCF54\uB4DC\uB098 \uBE44\uBC00\uBC88\uD638\uAC00 \uB9DE\uC9C0 \uC54A\uC544\uC694.");
    }
    await env.DB.prepare("UPDATE families SET fails = 0, lock_until = 0 WHERE id = ?").bind(f.id).run();
    return json({ token: await newSession(env, f.id), code });
  }
  const me = await auth(req, env);
  if (!me) return err("auth", 401, "\uB2E4\uC2DC \uB85C\uADF8\uC778\uD574 \uC8FC\uC138\uC694.");
  if (path === "/api/family/logout" && m === "POST") {
    await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(await sha256(me.token)).run();
    return json({ ok: true });
  }
  if (path === "/api/profiles" && m === "GET") {
    const { results } = await env.DB.prepare("SELECT id, data, updated FROM profiles WHERE family_id = ?").bind(me.familyId).all();
    const profiles = {};
    for (const r of results) {
      try {
        profiles[r.id] = JSON.parse(r.data);
      } catch {
      }
    }
    return json({ code: me.code, profiles });
  }
  const pm = path.match(/^\/api\/profiles\/([^/]+)$/);
  if (pm) {
    const id = pm[1];
    if (!PID_RE.test(id)) return err("bad_id", 400, "\uC798\uBABB\uB41C \uD68C\uC6D0 \uBC88\uD638\uC608\uC694.");
    if (m === "PUT") {
      const b = await readBody(req, MAX_PROFILE_BYTES + 1e3);
      if (!b || typeof b !== "object" || Array.isArray(b) || typeof b.name !== "string" || b.name.length > 20) return err("bad_profile", 400, "\uD68C\uC6D0 \uC815\uBCF4\uAC00 \uC62C\uBC14\uB974\uC9C0 \uC54A\uC544\uC694.");
      const data = JSON.stringify(b);
      if (data.length > MAX_PROFILE_BYTES) return err("too_big", 413, "\uAE30\uB85D\uC774 \uB108\uBB34 \uCEE4\uC694.");
      const count = await env.DB.prepare("SELECT COUNT(*) AS n FROM profiles WHERE family_id = ? AND id != ?").bind(me.familyId, id).first();
      if (count.n >= MAX_PROFILES) return err("too_many", 409, `\uD55C \uAC00\uC871\uC5D0 \uD68C\uC6D0\uC740 ${MAX_PROFILES}\uBA85\uAE4C\uC9C0 \uB9CC\uB4E4 \uC218 \uC788\uC5B4\uC694.`);
      const updated = Number(b.u) || Date.now();
      const prev = await env.DB.prepare("SELECT updated FROM profiles WHERE family_id = ? AND id = ?").bind(me.familyId, id).first();
      if (prev && prev.updated > updated) return json({ ok: true, stale: true });
      await env.DB.prepare("INSERT INTO profiles (family_id, id, data, updated) VALUES (?, ?, ?, ?) ON CONFLICT(family_id, id) DO UPDATE SET data = excluded.data, updated = excluded.updated").bind(me.familyId, id, data, updated).run();
      return json({ ok: true });
    }
    if (m === "DELETE") {
      await env.DB.prepare("DELETE FROM profiles WHERE family_id = ? AND id = ?").bind(me.familyId, id).run();
      return json({ ok: true });
    }
  }
  return err("not_found", 404, "\uC5C6\uB294 \uC8FC\uC18C\uC608\uC694.");
}
__name(api, "api");
var VS_GAMES = ["spot", "tetris", "rhythm", "fly", "mole"];
var AVATARS = ["bear", "rabbit", "cat", "dog", "penguin", "fox", "frog", "chick"];
var cleanName = /* @__PURE__ */ __name((s) => String(s || "").replace(/[\u0000-\u001f\u007f<>&"'`]/g, "").trim().slice(0, 8) || "\uCE5C\uAD6C", "cleanName");
var Arena = class extends DurableObject {
  static {
    __name(this, "Arena");
  }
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
    const wait = this.ctx.getWebSockets().find((ws) => {
      if (ws === server) return false;
      const a = ws.deserializeAttachment();
      return a && !a.partner && !a.done;
    });
    if (wait) {
      const o = wait.deserializeAttachment();
      o.partner = me.id;
      me.partner = o.id;
      wait.serializeAttachment(o);
      server.serializeAttachment(me);
      const seed = Math.floor(Math.random() * 2147483646) + 1, now = Date.now(), start = now + 4500;
      try {
        wait.send(JSON.stringify({ type: "match", seed, side: 0, start, now, opp: { name: me.name, av: me.av } }));
      } catch (e) {
      }
      try {
        server.send(JSON.stringify({ type: "match", seed, side: 1, start, now, opp: { name: o.name, av: o.av } }));
      } catch (e) {
      }
    } else {
      try {
        server.send(JSON.stringify({ type: "waiting" }));
      } catch (e) {
      }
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
    if (p) {
      try {
        p.send(msg);
      } catch (e) {
      }
    }
  }
  leave(ws) {
    const a = ws.deserializeAttachment();
    const p = this.partnerOf(ws);
    if (p) {
      try {
        p.send(JSON.stringify({ type: "left" }));
      } catch (e) {
      }
      const pa = p.deserializeAttachment();
      pa.partner = null;
      pa.done = true;
      p.serializeAttachment(pa);
    }
    if (a) {
      a.partner = null;
      a.done = true;
      try {
        ws.serializeAttachment(a);
      } catch (e) {
      }
    }
  }
  webSocketClose(ws, code) {
    this.leave(ws);
    try {
      ws.close(code === 1005 ? 1e3 : code, "bye");
    } catch (e) {
    }
  }
  webSocketError(ws) {
    this.leave(ws);
  }
};
var MULTI_GAMES = ["mole", "rhythm", "fly", "bomb", "aping", "spot"];
var NO_BOTS = ["spot", "fly", "bomb", "aping"];
var ROOM_TITLES = 6;
var ROOM_MAX = 5;
var ROOMS_LIMIT = 60;
var rid = /* @__PURE__ */ __name(() => Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[b % 32]).join(""), "rid");
var Hall = class extends DurableObject {
  static {
    __name(this, "Hall");
  }
  constructor(ctx, env) {
    super(ctx, env);
    this.rooms = null;
    this.ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
  }
  async load() {
    if (!this.rooms) this.rooms = await this.ctx.storage.get("rooms") || {};
    const live = new Set(this.ctx.getWebSockets().map((w) => w.deserializeAttachment()?.id).filter(Boolean));
    for (const r of Object.values(this.rooms)) {
      r.members = r.members.filter((m) => live.has(m.id));
      if (!r.members.length) delete this.rooms[r.id];
      else if (!r.members.some((m) => m.id === r.host)) r.host = r.members[0].id;
    }
    return this.rooms;
  }
  save() {
    return this.ctx.storage.put("rooms", this.rooms);
  }
  sock(id) {
    return this.ctx.getWebSockets(id)[0] || null;
  }
  tx(ws, m) {
    if (ws) try {
      ws.send(typeof m === "string" ? m : JSON.stringify(m));
    } catch (e) {
    }
  }
  listOf() {
    return Object.values(this.rooms).sort((a, b) => b.at - a.at).map((r) => {
      const h = r.members.find((m) => m.id === r.host) || r.members[0];
      return { id: r.id, game: r.game, title: r.title, dif: r.dif | 0, lock: !!r.pin, n: r.members.length, bots: r.bots, state: r.state, host: { name: h.name, av: h.av } };
    });
  }
  pushList() {
    const msg = JSON.stringify({ t: "list", rooms: this.listOf() });
    for (const w of this.ctx.getWebSockets()) {
      const a = w.deserializeAttachment();
      if (a && !a.room) this.tx(w, msg);
    }
  }
  roomView(r) {
    return { id: r.id, game: r.game, title: r.title, dif: r.dif | 0, lock: !!r.pin, host: r.host, bots: r.bots, state: r.state, members: r.members.map((m) => ({ id: m.id, name: m.name, av: m.av, ready: m.ready, playing: m.playing })) };
  }
  pushRoom(r) {
    const msg = JSON.stringify({ t: "room", room: this.roomView(r) });
    r.members.forEach((m) => this.tx(this.sock(m.id), msg));
  }
  toRoom(r, m, exceptId) {
    const msg = JSON.stringify(m);
    r.members.forEach((x) => {
      if (x.id !== exceptId) this.tx(this.sock(x.id), msg);
    });
  }
  async fetch(req) {
    if (req.headers.get("Upgrade") !== "websocket") return new Response("websocket only", { status: 426 });
    if (this.ctx.getWebSockets().length > 400) return new Response("busy", { status: 503 });
    const url = new URL(req.url), av = url.searchParams.get("av");
    const me = { id: crypto.randomUUID().slice(0, 12), name: cleanName(url.searchParams.get("name")), av: AVATARS.includes(av) ? av : "bear", room: null, fails: 0 };
    const pair = new WebSocketPair();
    this.ctx.acceptWebSocket(pair[1], [me.id]);
    pair[1].serializeAttachment(me);
    await this.load();
    this.tx(pair[1], { t: "hello", id: me.id });
    this.tx(pair[1], { t: "list", rooms: this.listOf() });
    return new Response(null, { status: 101, webSocket: pair[0] });
  }
  async webSocketMessage(ws, raw) {
    if (typeof raw !== "string" || raw.length > 4096) return;
    let m;
    try {
      m = JSON.parse(raw);
    } catch (e) {
      return;
    }
    const me = ws.deserializeAttachment();
    if (!me) return;
    await this.load();
    const room = me.room ? this.rooms[me.room] : null;
    const mem = room && room.members.find((x) => x.id === me.id);
    const fail = /* @__PURE__ */ __name((code, msg) => this.tx(ws, { t: "err", code, msg }), "fail");
    if (m.t === "g") {
      if (!room || room.state !== "play") return;
      let from = me.id;
      if (m.as) {
        if (room.host !== me.id || !/^b[1-4]$/.test(m.as)) return;
        from = m.as;
      }
      return this.toRoom(room, { t: "g", from, d: m.d }, me.id);
    }
    if (m.t === "create") {
      if (room) await this.leave(ws, me);
      if (!MULTI_GAMES.includes(m.game)) return fail("bad_game", "\uC5EC\uB7EC \uBA85\uC774 \uD560 \uC218 \uC5C6\uB294 \uAC8C\uC784\uC774\uC5D0\uC694.");
      if (Object.keys(this.rooms).length >= ROOMS_LIMIT) return fail("full", "\uC9C0\uAE08\uC740 \uBC29\uC774 \uB108\uBB34 \uB9CE\uC544\uC694. \uC5F4\uB9B0 \uBC29\uC5D0 \uB4E4\uC5B4\uAC00 \uBCF4\uC138\uC694.");
      const pin = m.pin == null || m.pin === "" ? "" : String(m.pin);
      if (pin && !/^\d{4}$/.test(pin)) return fail("bad_pin", "\uBE44\uBC00\uBC88\uD638\uB294 \uC22B\uC790 4\uC790\uB9AC\uC608\uC694.");
      let id = rid();
      while (this.rooms[id]) id = rid();
      const r = {
        id,
        game: m.game,
        title: Math.max(0, Math.min(ROOM_TITLES - 1, m.title | 0)),
        pin,
        host: me.id,
        dif: Math.max(0, Math.min(3, m.dif | 0)),
        bots: NO_BOTS.includes(m.game) ? 0 : Math.max(0, Math.min(4, m.bots | 0)),
        state: "wait",
        at: Date.now(),
        members: [{ id: me.id, name: me.name, av: me.av, ready: true, playing: false }]
      };
      this.rooms[id] = r;
      me.room = id;
      ws.serializeAttachment(me);
      await this.save();
      this.pushRoom(r);
      this.pushList();
      return;
    }
    if (m.t === "join") {
      const r = this.rooms[String(m.room || "")];
      if (!r) return fail("gone", "\uBC29\uC774 \uC5C6\uC5B4\uC84C\uC5B4\uC694.");
      if (room && room.id === r.id) return this.pushRoom(r);
      if (r.state !== "wait") return fail("playing", "\uC9C0\uAE08 \uAC8C\uC784 \uC911\uC778 \uBC29\uC774\uC5D0\uC694. \uB05D\uB098\uBA74 \uB4E4\uC5B4\uAC08 \uC218 \uC788\uC5B4\uC694.");
      if (r.members.length >= ROOM_MAX) return fail("full", "\uBC29\uC774 \uAF49 \uCC3C\uC5B4\uC694.");
      if (r.pin) {
        if (me.fails >= 6) return fail("locked", "\uBE44\uBC00\uBC88\uD638\uB97C \uB108\uBB34 \uB9CE\uC774 \uD2C0\uB838\uC5B4\uC694. \uB2E4\uB978 \uBC29\uC744 \uACE8\uB77C \uC8FC\uC138\uC694.");
        if (String(m.pin || "") !== r.pin) {
          me.fails++;
          ws.serializeAttachment(me);
          return fail("bad_pin", "\uBE44\uBC00\uBC88\uD638\uAC00 \uB9DE\uC9C0 \uC54A\uC544\uC694.");
        }
      }
      if (room) await this.leave(ws, me);
      r.members.push({ id: me.id, name: me.name, av: me.av, ready: false, playing: false });
      if (r.members.length + r.bots > ROOM_MAX) r.bots = ROOM_MAX - r.members.length;
      me.room = r.id;
      ws.serializeAttachment(me);
      await this.save();
      this.pushRoom(r);
      this.pushList();
      return;
    }
    if (!room || !mem) {
      if (m.t === "leave") this.tx(ws, { t: "list", rooms: this.listOf() });
      return;
    }
    const host = room.host === me.id;
    if (m.t === "leave") {
      await this.leave(ws, me);
      return;
    }
    if (m.t === "ready") {
      mem.ready = !!m.v;
      await this.save();
      this.pushRoom(room);
      return;
    }
    if (m.t === "bots" && host && room.state === "wait" && !NO_BOTS.includes(room.game)) {
      room.bots = Math.max(0, Math.min(ROOM_MAX - room.members.length, m.n | 0));
      await this.save();
      this.pushRoom(room);
      this.pushList();
      return;
    }
    if (m.t === "kick" && host && m.id !== me.id) {
      const tw = this.sock(String(m.id));
      const ta = tw && tw.deserializeAttachment();
      if (ta && ta.room === room.id) {
        this.tx(tw, { t: "kicked" });
        await this.leave(tw, ta);
      }
      return;
    }
    if (m.t === "back") {
      mem.playing = false;
      mem.ready = room.host === me.id;
      if (!room.members.some((x) => x.playing)) room.state = "wait";
      await this.save();
      this.pushRoom(room);
      this.pushList();
      return;
    }
    if (m.t === "start" && host) {
      if (room.state !== "wait") return fail("playing", "\uC544\uC9C1 \uAC8C\uC784 \uC911\uC778 \uCE5C\uAD6C\uAC00 \uC788\uC5B4\uC694.");
      if (room.members.some((x) => x.playing)) return fail("playing", "\uC544\uC9C1 \uAC8C\uC784 \uC911\uC778 \uCE5C\uAD6C\uAC00 \uC788\uC5B4\uC694.");
      if (room.members.some((x) => x.id !== room.host && !x.ready)) return fail("not_ready", "\uBAA8\uB450 \uC900\uBE44\uD558\uBA74 \uC2DC\uC791\uD560 \uC218 \uC788\uC5B4\uC694.");
      const bots = Math.min(room.bots, ROOM_MAX - room.members.length);
      if (room.members.length + bots < 2) return fail("alone", "\uAC19\uC774 \uD560 \uCE5C\uAD6C\uB098 \uCEF4\uD4E8\uD130\uAC00 \uD55C \uBA85 \uB354 \uD544\uC694\uD574\uC694.");
      const seed = Math.floor(Math.random() * 2147483646) + 1, now = Date.now(), start = now + 4500;
      const players = room.members.map((x) => ({ id: x.id, name: x.name, av: x.av }));
      for (let i = 1; i <= bots; i++) players.push({ id: "b" + i, name: "\uCEF4\uD4E8\uD130 " + i, av: AVATARS[(seed + i * 3) % AVATARS.length], bot: true });
      room.state = "play";
      room.members.forEach((x) => {
        x.playing = true;
        x.ready = false;
      });
      await this.save();
      this.toRoom(room, { t: "start", game: room.game, dif: room.dif | 0, seed, start, now, players, host: room.host });
      this.pushRoom(room);
      this.pushList();
      return;
    }
  }
  async leave(ws, me) {
    const r = me.room && this.rooms[me.room];
    me.room = null;
    try {
      ws.serializeAttachment(me);
    } catch (e) {
    }
    if (r) {
      r.members = r.members.filter((x) => x.id !== me.id);
      if (!r.members.length) delete this.rooms[r.id];
      else {
        if (r.host === me.id) {
          r.host = r.members[0].id;
          r.members[0].ready = true;
        }
        if (r.state === "play") this.toRoom(r, { t: "g", from: me.id, d: { e: "left" } });
        if (!r.members.some((x) => x.playing)) r.state = "wait";
        this.pushRoom(r);
      }
      await this.save();
    }
    this.tx(ws, { t: "list", rooms: this.listOf() });
    this.pushList();
  }
  async webSocketClose(ws, code) {
    const me = ws.deserializeAttachment();
    await this.load();
    if (me && me.room) {
      me.room && await this.leave(ws, me);
    }
    try {
      ws.close(code === 1005 ? 1e3 : code, "bye");
    } catch (e) {
    }
  }
  async webSocketError(ws) {
    const me = ws.deserializeAttachment();
    await this.load();
    if (me && me.room) await this.leave(ws, me);
  }
};
var worker_default = {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (!url.pathname.startsWith("/api/")) return new Response("Not found", { status: 404 });
    if (url.pathname === "/api/hall") {
      if (req.headers.get("Upgrade") !== "websocket") return err("websocket", 426, "\uC6F9\uC18C\uCF13 \uC5F0\uACB0\uC774 \uD544\uC694\uD574\uC694.");
      return env.HALL.get(env.HALL.idFromName("hall")).fetch(req);
    }
    if (url.pathname === "/api/vs") {
      const game = url.searchParams.get("game");
      if (!VS_GAMES.includes(game)) return err("bad_game", 400, "\uB300\uC804\uD560 \uC218 \uC5C6\uB294 \uAC8C\uC784\uC774\uC5D0\uC694.");
      if (req.headers.get("Upgrade") !== "websocket") return err("websocket", 426, "\uC6F9\uC18C\uCF13 \uC5F0\uACB0\uC774 \uD544\uC694\uD574\uC694.");
      return env.ARENA.get(env.ARENA.idFromName("arena-" + game)).fetch(req);
    }
    try {
      return await api(req, env, url);
    } catch (e) {
      if (e && e.status) return err("bad_request", e.status, "\uC694\uCCAD\uC744 \uCC98\uB9AC\uD560 \uC218 \uC5C6\uC5B4\uC694.");
      console.error(e);
      return err("server", 500, "\uC7A0\uAE50 \uBB38\uC81C\uAC00 \uC0DD\uACBC\uC5B4\uC694. \uC870\uAE08 \uB4A4\uC5D0 \uB2E4\uC2DC \uD574 \uC8FC\uC138\uC694.");
    }
  }
};

// node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
var drainBody = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;

// node_modules/wrangler/templates/middleware/middleware-miniflare3-json-error.ts
function reduceError(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError(e.cause)
  };
}
__name(reduceError, "reduceError");
var jsonError = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError(e);
    const body = JSON.stringify(error);
    const headers = {
      "Content-Type": "application/json",
      "MF-Experimental-Error-Stack": "true"
    };
    const encoded = encodeURIComponent(body);
    if (encoded.length <= 8192) {
      headers["MF-Experimental-Error-Stack-Payload"] = encoded;
    }
    return new Response(body, { status: 500, headers });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default = jsonError;

// .wrangler/tmp/bundle-VxeOEV/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default,
  middleware_miniflare3_json_error_default
];
var middleware_insertion_facade_default = worker_default;

// node_modules/wrangler/templates/middleware/common.ts
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env, ctx, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");

// .wrangler/tmp/bundle-VxeOEV/middleware-loader.entry.ts
var __Facade_ScheduledController__ = class ___Facade_ScheduledController__ {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  scheduledTime;
  cron;
  static {
    __name(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name((request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name((type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;
export {
  Arena,
  Hall,
  __INTERNAL_WRANGLER_MIDDLEWARE__,
  middleware_loader_entry_default as default
};
//# sourceMappingURL=worker.js.map
