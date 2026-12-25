/* 최씨네 게임장 API — 가족 계정(가족 코드 + 숫자 비밀번호)과 회원 기록 저장 (Cloudflare D1), 1:1 대전 자동 매칭 (Durable Object) */
import { DurableObject } from "cloudflare:workers";
const DAY = 86400000;
const SESSION_DAYS = 180;
const MAX_PROFILE_BYTES = 150000;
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

  // ── 공용 포인트 통장 (우아한남매 공부방 wooahmj-db, 0.5점 단위 amount_x2) ──
  if (path === "/api/points" || path.startsWith("/api/points/")) {
    if (!env.POINTS) return err("no_points", 503, "포인트 통장이 연결되지 않았어요.");
    const P = env.POINTS;
    const rules = async () => {
      const { results } = await P.prepare("SELECT key, value FROM point_rules").all();
      const r = Object.fromEntries(results.map(x => [x.key, x.value]));
      return { unit_x2: r.unit_x2 ?? 1, daily_cap_x2: r.daily_cap_x2 ?? 20, game_x2: r.game_x2 ?? 2, free_min: r.free_min ?? 10 };
    };
    const kstMidnight = () => { const d = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10); return Math.floor((Date.parse(d + "T00:00:00Z") - 9 * 36e5) / 1000); };
    const linkOf = async pid => (await P.prepare("SELECT user_id FROM point_links WHERE arcade_family_id = ? AND arcade_profile_id = ?").bind(me.familyId, String(pid || "")).first())?.user_id || null;
    // 공부 먼저: 보호자가 켠 아이(point_rules game_lock_<아이>)는 오늘의 코스를 다 마쳐야 게임 가능
    const kstDay = () => new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10);
    const courseLock = async uid => {
      const on = await P.prepare("SELECT value FROM point_rules WHERE key = ?").bind("game_lock_" + uid).first();
      if (!on || !on.value) return null;
      const c = await P.prepare("SELECT slots FROM course_days WHERE user_id = ? AND day = ?").bind(uid, kstDay()).first().catch(() => null);
      if (!c) return { left: null };
      let sl = [];
      try { sl = JSON.parse(c.slots); } catch {}
      const left = sl.filter(x => !x.done).length;
      return left ? { left, total: sl.length } : null;
    };
    // 하루 게임 판수: 보호자가 켠 아이(game_limit_<아이>)만. 기본 판수(평일·주말) + 코스 완주 + 공부 시간 + 주간 완주 보너스(주말), 최대치까지
    const allowance = async uid => {
      const all = Object.fromEntries((await P.prepare("SELECT key, value FROM point_rules").all()).results.map(x => [x.key, x.value]));
      if (!all["game_limit_" + uid]) return null;
      const g = (k, d) => all[k] ?? d;
      const day = kstDay(), wd = new Date(day + "T00:00:00Z").getUTCDay(), weekend = wd === 0 || wd === 6;
      const base = weekend ? g("game_we", 8) : g("game_wd", 5);
      const course = await P.prepare("SELECT slots FROM course_days WHERE user_id = ? AND day = ?").bind(uid, day).first().catch(() => null);
      const full = c => { try { const sl = JSON.parse(c.slots); return sl.length > 0 && sl.every(x => x.done); } catch { return false; } };
      const courseBonus = course && full(course) ? g("game_course_bonus", 2) : 0;
      const sec = (await P.prepare("SELECT seconds FROM study_days WHERE user_id = ? AND day = ?").bind(uid, day).first().catch(() => null))?.seconds || 0;
      const per = Math.max(5, g("game_study_min", 15)), studyBonus = Math.min(g("game_study_max", 4), Math.floor(sec / 60 / per));
      let weekBonus = 0;
      if (weekend && g("game_week_bonus", 3) > 0) {          // 이번 주 월~금 코스를 모두 마쳤으면 주말 보너스
        const back = wd === 6 ? 5 : 6, mon = new Date(Date.parse(day + "T00:00:00Z") - back * 864e5).toISOString().slice(0, 10);
        const fri = new Date(Date.parse(mon + "T00:00:00Z") + 4 * 864e5).toISOString().slice(0, 10);
        const { results } = await P.prepare("SELECT slots FROM course_days WHERE user_id = ? AND day BETWEEN ? AND ?").bind(uid, mon, fri).all().catch(() => ({ results: [] }));
        if (results.length >= 5 && results.every(full)) weekBonus = g("game_week_bonus", 3);
      }
      const allowed = Math.min(g("game_max", 14), base + courseBonus + studyBonus + weekBonus);
      const played = (await P.prepare("SELECT COUNT(*) AS n FROM points_ledger WHERE user_id = ? AND kind = 'game' AND created_at >= ?").bind(uid, kstMidnight()).first())?.n || 0;
      const nextIn = studyBonus < g("game_study_max", 4) ? Math.max(1, per * (studyBonus + 1) - Math.floor(sec / 60)) : null;
      return { base, course_bonus: courseBonus, course_done: courseBonus > 0, study_bonus: studyBonus, week_bonus: weekBonus, allowed, played, left: Math.max(0, allowed - played),
        study_min: Math.floor(sec / 60), next_study_min: nextIn, per_min: per, course_bonus_n: g("game_course_bonus", 2), max: g("game_max", 14) };
    };
    const balance = async uid => P.prepare(`SELECT (SELECT COALESCE(SUM(amount_x2),0) FROM points_ledger WHERE user_id = ?1) AS balance_x2,
        (SELECT COALESCE(SUM(amount_x2),0) FROM points_ledger WHERE user_id = ?1 AND kind = 'study' AND created_at >= ?2) AS today_x2`).bind(uid, kstMidnight()).first();

    if (path === "/api/points" && m === "GET") {
      const { results } = await P.prepare("SELECT arcade_profile_id AS pid, user_id FROM point_links WHERE arcade_family_id = ?").bind(me.familyId).all();
      const links = {};
      for (const l of results) links[l.pid] = { user: l.user_id, ...(await balance(l.user_id)), lock: await courseLock(l.user_id), allow: await allowance(l.user_id) };
      return json({ links, rules: await rules() });
    }
    const b = await readBody(req).catch(() => ({})) || {};
    const uid = await linkOf(b.pid);
    if (!uid) return err("not_linked", 404, "공부방과 연결되지 않은 회원이에요.");
    if (path === "/api/points/spend" && m === "POST") {
      const r = await rules(), BIG = ["pool", "soccer", "basket", "bubble", "bowling", "baduk", "golf", "runner", "merge", "hockey", "bricks", "archery", "curling", "match3", "color"], cost = BIG.includes(String(b.game || "")) ? 8 : r.game_x2, rid = String(b.rid || "");   // 새 게임은 한 판에 4포인트(8칸)
      if (!/^[a-z0-9_-]{8,40}$/i.test(rid)) return err("bad_request", 400, "요청 번호가 잘못됐어요.");
      const lock = await courseLock(uid);
      if (lock) return json({ ok: false, error: "course_first", code: "course_first", lock, ...(await balance(uid)) }, 403);
      const allow = await allowance(uid);
      if (allow && allow.left <= 0) {
        const dup = await P.prepare("SELECT 1 FROM points_ledger WHERE ref = ?").bind("arcade:" + me.familyId + ":" + rid).first();
        if (!dup) return json({ ok: false, error: "game_limit", code: "game_limit", allow, ...(await balance(uid)) }, 403);
      }
      if (cost > 0 || allow) {     // 판수를 세려면 0P 게임도 한 줄 남김
        const res = await P.prepare(`INSERT OR IGNORE INTO points_ledger (user_id, amount_x2, kind, source, reason, ref)
            SELECT ?1, -?2, 'game', 'arcade', ?3, ?4 WHERE (SELECT COALESCE(SUM(amount_x2),0) FROM points_ledger WHERE user_id = ?1) >= ?2`)
          .bind(uid, cost, String(b.why || "게임").slice(0, 30), "arcade:" + me.familyId + ":" + rid).run();
        if (!res.meta.changes) {
          const dup = await P.prepare("SELECT 1 FROM points_ledger WHERE ref = ?").bind("arcade:" + me.familyId + ":" + rid).first();
          if (!dup) return json({ ok: false, error: "not_enough", ...(await balance(uid)), cost_x2: cost }, 409);
        }
      }
      return json({ ok: true, ...(await balance(uid)), cost_x2: cost, allow: await allowance(uid) });
    }
    if (path === "/api/points/adjust" && m === "POST") {
      // V210: 포인트 주기·빼기는 공부방 선생님방(보호자 비밀번호)에서만 해요.
      return err("use_teacher", 403, "공부방 선생님방에서 해 주세요.");
    }
    return err("not_found", 404, "없는 주소예요.");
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


const xmlEscape = value => String(value).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[ch]);
async function tts(req, env) {
  if (req.method !== "POST") return err("method", 405, "음성 요청은 POST 방식만 사용할 수 있어요.");
  const me = await auth(req, env);
  if (!me) return err("auth", 401, "가족 계정에 로그인한 뒤 다시 시도해 주세요.");
  const b = await readBody(req, 5000);
  const text = String(b.text || "").trim();
  const profileId = String(b.profileId || "");
  if (!PID_RE.test(profileId)) return err("bad_profile", 400, "회원 정보를 확인할 수 없어요.");
  if (!text || text.length > 600) return err("bad_text", 400, "읽을 문장은 1~600자로 보내 주세요.");
  const row = await env.DB.prepare("SELECT data FROM profiles WHERE family_id = ? AND id = ?")
    .bind(me.familyId, profileId).first();
  if (!row) return err("profile", 403, "가족 계정의 회원만 사용할 수 있어요.");
  let profile;
  try { profile = JSON.parse(row.data); } catch { return err("profile", 403, "회원 정보를 확인할 수 없어요."); }
  if (profile?.study?.mode !== "ain") return err("mode", 403, "아인이 모드에서만 문제 읽기를 사용할 수 있어요.");
  const region = String(env.AZURE_SPEECH_REGION || "").trim().toLowerCase();
  const key = String(env.AZURE_SPEECH_KEY || "");
  if (!key || !/^[a-z0-9-]{2,30}$/.test(region)) {
    return err("tts_unconfigured", 503, "고품질 음성 설정이 아직 연결되지 않았어요.");
  }
  const ssml = '<speak version="1.0" xml:lang="ko-KR"><voice name="ko-KR-SunHiNeural"><prosody rate="-5%" pitch="+2%">' +
    xmlEscape(text) + '</prosody></voice></speak>';
  const upstream = await fetch("https://" + region + ".tts.speech.microsoft.com/cognitiveservices/v1", {
    method: "POST",
    headers: {
      "Ocp-Apim-Subscription-Key": key,
      "Content-Type": "application/ssml+xml",
      "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3",
      "User-Agent": "choi-arcade"
    },
    body: ssml
  });
  if (!upstream.ok) {
    if (upstream.status === 429) return err("tts_limit", 429, "무료 음성 요청이 잠시 많아요. 잠시 후 다시 눌러 주세요.");
    return err("tts_upstream", 502, "고품질 음성을 가져오지 못했어요.");
  }
  return new Response(await upstream.arrayBuffer(), {
    headers: { "content-type": "audio/mpeg", "cache-control": "private, max-age=86400" }
  });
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


/* ---------- 대기실과 방 (최대 5명) ---------- */
const MULTI_GAMES = ["mole", "rhythm", "fly", "bomb", "aping", "spot"];
const NO_BOTS = ["spot", "fly", "bomb", "aping"]; // 틀린그림찾기는 실제로 찾아야 하고, 캡틴인우출동는 협동이라 컴퓨터 없이
const ROOM_TITLES = 6, ROOM_MAX = 5, ROOMS_LIMIT = 60;
const rid = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), b => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[b % 32]).join("");

export class Hall extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.rooms = null;
    this.ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
  }
  async load() {
    if (!this.rooms) this.rooms = (await this.ctx.storage.get("rooms")) || {};
    // 연결이 끊긴 사람은 방에서 빼기 (잠들었다 깨어났을 때)
    const live = new Set(this.ctx.getWebSockets().map(w => w.deserializeAttachment()?.id).filter(Boolean));
    for (const r of Object.values(this.rooms)) {
      r.members = r.members.filter(m => live.has(m.id));
      if (!r.members.length) delete this.rooms[r.id];
      else if (!r.members.some(m => m.id === r.host)) r.host = r.members[0].id;
    }
    return this.rooms;
  }
  save() { return this.ctx.storage.put("rooms", this.rooms); }
  sock(id) { return this.ctx.getWebSockets(id)[0] || null; }
  tx(ws, m) { if (ws) try { ws.send(typeof m === "string" ? m : JSON.stringify(m)); } catch (e) {} }
  listOf() {
    return Object.values(this.rooms).sort((a, b) => b.at - a.at).map(r => {
      const h = r.members.find(m => m.id === r.host) || r.members[0];
      return { id: r.id, game: r.game, title: r.title, dif: r.dif | 0, lock: !!r.pin, n: r.members.length, bots: r.bots, state: r.state, host: { name: h.name, av: h.av } };
    });
  }
  pushList() {
    const msg = JSON.stringify({ t: "list", rooms: this.listOf() });
    for (const w of this.ctx.getWebSockets()) { const a = w.deserializeAttachment(); if (a && !a.room) this.tx(w, msg); }
  }
  roomView(r) { return { id: r.id, game: r.game, title: r.title, dif: r.dif | 0, lock: !!r.pin, host: r.host, bots: r.bots, state: r.state, members: r.members.map(m => ({ id: m.id, name: m.name, av: m.av, ready: m.ready, playing: m.playing })) }; }
  pushRoom(r) { const msg = JSON.stringify({ t: "room", room: this.roomView(r) }); r.members.forEach(m => this.tx(this.sock(m.id), msg)); }
  toRoom(r, m, exceptId) { const msg = JSON.stringify(m); r.members.forEach(x => { if (x.id !== exceptId) this.tx(this.sock(x.id), msg); }); }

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
    let m; try { m = JSON.parse(raw); } catch (e) { return; }
    const me = ws.deserializeAttachment(); if (!me) return;
    await this.load();
    const room = me.room ? this.rooms[me.room] : null;
    const mem = room && room.members.find(x => x.id === me.id);
    const fail = (code, msg) => this.tx(ws, { t: "err", code, msg });

    if (m.t === "g") { // 게임 중 메시지 중계
      if (!room || room.state !== "play") return;
      let from = me.id;
      if (m.as) { if (room.host !== me.id || !/^b[1-4]$/.test(m.as)) return; from = m.as; }
      return this.toRoom(room, { t: "g", from, d: m.d }, me.id);
    }
    if (m.t === "create") {
      if (room) await this.leave(ws, me);
      if (!MULTI_GAMES.includes(m.game)) return fail("bad_game", "여러 명이 할 수 없는 게임이에요.");
      if (Object.keys(this.rooms).length >= ROOMS_LIMIT) return fail("full", "지금은 방이 너무 많아요. 열린 방에 들어가 보세요.");
      const pin = m.pin == null || m.pin === "" ? "" : String(m.pin);
      if (pin && !/^\d{4}$/.test(pin)) return fail("bad_pin", "비밀번호는 숫자 4자리예요.");
      let id = rid(); while (this.rooms[id]) id = rid();
      const r = { id, game: m.game, title: Math.max(0, Math.min(ROOM_TITLES - 1, m.title | 0)), pin, host: me.id, dif: Math.max(0, Math.min(3, m.dif | 0)), bots: NO_BOTS.includes(m.game) ? 0 : Math.max(0, Math.min(4, m.bots | 0)), state: "wait", at: Date.now(),
        members: [{ id: me.id, name: me.name, av: me.av, ready: true, playing: false }] };
      this.rooms[id] = r; me.room = id; ws.serializeAttachment(me);
      await this.save(); this.pushRoom(r); this.pushList(); return;
    }
    if (m.t === "join") {
      const r = this.rooms[String(m.room || "")];
      if (!r) return fail("gone", "방이 없어졌어요.");
      if (room && room.id === r.id) return this.pushRoom(r);
      if (r.state !== "wait") return fail("playing", "지금 게임 중인 방이에요. 끝나면 들어갈 수 있어요.");
      if (r.members.length >= ROOM_MAX) return fail("full", "방이 꽉 찼어요.");
      if (r.pin) {
        if (me.fails >= 6) return fail("locked", "비밀번호를 너무 많이 틀렸어요. 다른 방을 골라 주세요.");
        if (String(m.pin || "") !== r.pin) { me.fails++; ws.serializeAttachment(me); return fail("bad_pin", "비밀번호가 맞지 않아요."); }
      }
      if (room) await this.leave(ws, me);
      r.members.push({ id: me.id, name: me.name, av: me.av, ready: false, playing: false });
      if (r.members.length + r.bots > ROOM_MAX) r.bots = ROOM_MAX - r.members.length;
      me.room = r.id; ws.serializeAttachment(me);
      await this.save(); this.pushRoom(r); this.pushList(); return;
    }
    if (!room || !mem) { if (m.t === "leave") this.tx(ws, { t: "list", rooms: this.listOf() }); return; }
    const host = room.host === me.id;
    if (m.t === "leave") { await this.leave(ws, me); return; }
    if (m.t === "ready") { mem.ready = !!m.v; await this.save(); this.pushRoom(room); return; }
    if (m.t === "bots" && host && room.state === "wait" && !NO_BOTS.includes(room.game)) {
      room.bots = Math.max(0, Math.min(ROOM_MAX - room.members.length, m.n | 0)); await this.save(); this.pushRoom(room); this.pushList(); return;
    }
    if (m.t === "kick" && host && m.id !== me.id) {
      const tw = this.sock(String(m.id)); const ta = tw && tw.deserializeAttachment();
      if (ta && ta.room === room.id) { this.tx(tw, { t: "kicked" }); await this.leave(tw, ta); }
      return;
    }
    if (m.t === "back") {
      mem.playing = false; mem.ready = room.host === me.id;
      if (!room.members.some(x => x.playing)) room.state = "wait";
      await this.save(); this.pushRoom(room); this.pushList(); return;
    }
    if (m.t === "start" && host) {
      if (room.state !== "wait") return fail("playing", "아직 게임 중인 친구가 있어요.");
      if (room.members.some(x => x.playing)) return fail("playing", "아직 게임 중인 친구가 있어요.");
      if (room.members.some(x => x.id !== room.host && !x.ready)) return fail("not_ready", "모두 준비하면 시작할 수 있어요.");
      const bots = Math.min(room.bots, ROOM_MAX - room.members.length);
      if (room.members.length + bots < 2) return fail("alone", "같이 할 친구나 컴퓨터가 한 명 더 필요해요.");
      const seed = Math.floor(Math.random() * 2147483646) + 1, now = Date.now(), start = now + 4500;
      const players = room.members.map(x => ({ id: x.id, name: x.name, av: x.av }));
      for (let i = 1; i <= bots; i++) players.push({ id: "b" + i, name: "컴퓨터 " + i, av: AVATARS[(seed + i * 3) % AVATARS.length], bot: true });
      room.state = "play"; room.members.forEach(x => { x.playing = true; x.ready = false; });
      await this.save();
      this.toRoom(room, { t: "start", game: room.game, dif: room.dif | 0, seed, start, now, players, host: room.host });
      this.pushRoom(room); this.pushList(); return;
    }
  }
  async leave(ws, me) {
    const r = me.room && this.rooms[me.room];
    me.room = null; try { ws.serializeAttachment(me); } catch (e) {}
    if (r) {
      r.members = r.members.filter(x => x.id !== me.id);
      if (!r.members.length) delete this.rooms[r.id];
      else {
        if (r.host === me.id) { r.host = r.members[0].id; r.members[0].ready = true; }
        if (r.state === "play") this.toRoom(r, { t: "g", from: me.id, d: { e: "left" } });
        if (!r.members.some(x => x.playing)) r.state = "wait";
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
    if (me && me.room) { me.room && await this.leave(ws, me); }
    try { ws.close(code === 1005 ? 1000 : code, "bye"); } catch (e) {}
  }
  async webSocketError(ws) { const me = ws.deserializeAttachment(); await this.load(); if (me && me.room) await this.leave(ws, me); }
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (!url.pathname.startsWith("/api/")) return new Response("Not found", { status: 404 });
    if (url.pathname === "/api/tts") {
      try { return await tts(req, env); }
      catch (e) { if (e && e.status) return err("bad_request", e.status, "요청을 처리할 수 없어요."); console.error(e); return err("tts_server", 502, "음성을 준비하지 못했어요."); }
    }
    if (url.pathname === "/api/hall") {
      if (req.headers.get("Upgrade") !== "websocket") return err("websocket", 426, "웹소켓 연결이 필요해요.");
      return env.HALL.get(env.HALL.idFromName("hall")).fetch(req);
    }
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
