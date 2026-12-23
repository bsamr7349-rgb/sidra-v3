// Sidra (سدرة) — single page frontend. Served by worker.js.
// Note: the page is one String.raw template, so the client code uses no backticks.

const PAGE = String.raw`<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>سِدرة</title>
<style>
:root{--bg:#0d1117;--card:#171d27;--line:#2a3342;--text:#e8edf5;--dim:#93a0b4;--accent:#35d0ba;--warm:#f2b84b;--bad:#ff6b6b}
*{box-sizing:border-box}
[hidden]{display:none!important}
body{margin:0;background:radial-gradient(circle at 50% 0,#1b2635,var(--bg) 60%);color:var(--text);font:15px/1.6 system-ui,"Segoe UI",Tahoma,sans-serif;min-height:100vh}
header{display:flex;align-items:center;gap:10px;padding:12px 16px;max-width:1040px;margin:auto}
h1{font-size:22px;margin:0;color:var(--accent)}
#status{font-size:13px;color:var(--dim);border:1px solid var(--line);border-radius:99px;padding:2px 12px}
#status.live{color:var(--accent);border-color:var(--accent)}
.grow{flex:1}
button,select,input{font:inherit;color:var(--text);background:var(--card);border:1px solid var(--line);border-radius:10px;padding:8px 14px}
button{cursor:pointer}button:hover{border-color:var(--accent)}
button:focus-visible,select:focus-visible,input:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
button.primary{background:var(--accent);border-color:var(--accent);color:#06251f;font-weight:700}
button.on{border-color:var(--warm);color:var(--warm)}
button.danger{color:var(--bad)}
main{max-width:1040px;margin:auto;padding:0 12px 24px;display:grid;gap:12px;grid-template-columns:1fr 1fr}
@media(max-width:820px){main{grid-template-columns:1fr}}
.card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:12px;min-width:0}
.meters{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;font-size:12px;text-align:center}
.bar{height:7px;background:#0b0f15;border-radius:9px;overflow:hidden;margin-top:3px}
.bar i{display:block;height:100%;width:0;transition:width .6s}
#face{width:100%;max-width:420px;aspect-ratio:1;display:block;margin:auto}
#wave{width:100%;height:44px;display:block}
.row{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:8px}
#log{height:380px;overflow-y:auto;display:flex;flex-direction:column;gap:6px;padding:4px}
.msg{padding:6px 12px;border-radius:14px;max-width:85%;white-space:pre-wrap;overflow-wrap:anywhere}
.msg.user{background:#24405a;align-self:flex-start}
.msg.model{background:#1f3a36;align-self:flex-end}
.msg.sys{color:var(--dim);font-size:12px;align-self:center;text-align:center}
form{display:flex;gap:8px;margin-top:8px}form input{flex:1;min-width:0}
#drawer{position:fixed;top:0;bottom:0;left:0;width:min(330px,92vw);background:var(--card);border-right:1px solid var(--line);padding:16px;overflow-y:auto;z-index:20}
#drawer label{display:block;margin:12px 0 4px;color:var(--dim);font-size:13px}
#drawer select{width:100%}
#drawer .check{display:flex;gap:8px;align-items:center;color:var(--text)}
#lock{position:fixed;inset:0;background:#070a0fee;display:grid;place-items:center;z-index:30;padding:16px}
#lock form{flex-direction:column;width:min(320px,100%)}
audio{width:100%}
#ytBox{aspect-ratio:16/9;width:100%}#ytBox iframe{width:100%;height:100%;border:0;border-radius:10px}
</style>
</head>
<body>
<header>
  <h1>سِدرة</h1><span id="status" role="status">في وضع الانتظار</span>
  <span class="grow"></span>
  <button id="settingsBtn" aria-label="الإعدادات">⚙️ الإعدادات</button>
</header>

<main>
  <section class="card">
    <div class="meters" id="meters"></div>
    <canvas id="face" width="800" height="800" role="img" aria-label="وش سدرة"></canvas>
    <canvas id="wave" width="600" height="60"></canvas>
    <div class="row">
      <button class="primary" id="talkBtn">🎙️ ابدئي الكلام</button>
      <button id="muteBtn">🔇 ميوت</button>
      <button id="wakeBtn">👂 «يا سدرة»</button>
      <button id="oledBtn">📟 OLED</button>
    </div>
    <div class="row">
      <button id="petBtn">✋ Pet (TTP223)</button>
      <button id="bumpBtn">💥 Hard Bump (MPU6050)</button>
    </div>
  </section>

  <section class="card">
    <div id="log" aria-live="polite"></div>
    <form id="textForm">
      <input id="textInput" placeholder="اكتبي لسدرة..." autocomplete="off">
      <button class="primary">ابعت</button>
    </form>
  </section>

  <section class="card" id="mediaCard" style="grid-column:1/-1" hidden>
    <div class="row" style="justify-content:space-between;margin:0 0 8px">
      <strong id="mediaTitle"></strong>
      <button id="stopMediaBtn" class="danger">⏹ إيقاف</button>
    </div>
    <audio id="quran" controls preload="none" hidden></audio>
    <div id="ytBox" hidden><div id="ytPlayer"></div></div>
  </section>
</main>

<aside id="drawer" hidden>
  <div class="row" style="justify-content:space-between;margin:0"><strong>الإعدادات</strong><button id="closeDrawer">✕</button></div>
  <label for="modelSel">الموديل</label><select id="modelSel"></select>
  <label for="voiceSel">الصوت</label><select id="voiceSel"></select>
  <label for="skinSel">الشكل (Skin)</label><select id="skinSel"></select>
  <label for="animSel">جرّب حركة</label><select id="animSel"></select>
  <label class="check"><input type="checkbox" id="proactiveChk"> تبدأ هي الكلام بعد ٤٠ ثانية سكوت</label>
  <label class="check"><input type="checkbox" id="sfxChk"> المؤثرات الصوتية</label>
  <label>الذاكرة</label>
  <div class="row" style="justify-content:flex-start">
    <button id="exportBtn">⬇️ Export</button>
    <button id="importBtn">⬆️ Import</button>
    <button id="resetBtn" class="danger">Start Fresh</button>
    <button id="logoutBtn">قفل الجهاز ده</button>
  </div>
  <input type="file" id="importFile" accept="application/json" hidden>
</aside>

<div id="lock" hidden>
  <form id="lockForm" class="card">
    <strong>كلمة سر سِدرة</strong>
    <input type="password" id="passInput" autocomplete="current-password" required>
    <button class="primary">ادخل</button>
    <span id="lockErr" style="color:var(--bad)"></span>
  </form>
</div>

<script>
(function () {
'use strict';
var $ = function (id) { return document.getElementById(id); };
var WS_BASE = 'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.';
var SKINS = [['classic','Classic'],['scarred','Scarred'],['girl1','Girl 1 (رموش)'],['girl2','Girl 2 (فيونكة)'],['girl3','Girl 3 (قلوب)'],['toon','Toon'],['cyber','Cyber Visor'],['neoncat','Neon Cat'],['gamer','Gamer Headset'],['royal','Royal Crown']];

/* ============ storage + memory ============ */
function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
function lsDel(k) { try { localStorage.removeItem(k); } catch (e) {} }

function freshMemory(resetAt) {
  return {
    version: 1, updatedAt: resetAt || 0, resetAt: resetAt || 0, extractedAt: 0, lastSeen: Date.now(),
    profile: { name: '', traits: [], likes: [], dislikes: [], facts: [] },
    emotions: { bond: 20, mood: 65, anger: 0, sadness: 0, angerReason: '', angerAt: 0, sadReason: '', sadAt: 0 },
    history: [], summaries: [],
    settings: { model: 'gemini-live-1', voice: 'Aoede', skin: 'classic', proactive: true, sfx: true, oled: false, wake: false }
  };
}
function sanitize(m) {
  var f = freshMemory(0);
  if (!m || typeof m !== 'object') return f;
  var out = Object.assign(f, m);
  ['profile', 'emotions', 'settings'].forEach(function (k) { out[k] = Object.assign(freshMemory(0)[k], m[k] || {}); });
  ['traits', 'likes', 'dislikes', 'facts'].forEach(function (k) { if (!Array.isArray(out.profile[k])) out.profile[k] = []; });
  if (!Array.isArray(out.history)) out.history = [];
  if (!Array.isArray(out.summaries)) out.summaries = [];
  return out;
}

var mem = freshMemory(0);
try { mem = sanitize(JSON.parse(lsGet('sidra.memory'))); } catch (e) {}
var pass = lsGet('sidra.pass') || '';
var synced = false, saveTimer = null;

function api(path, opts) {
  opts = opts || {};
  opts.headers = Object.assign({ 'x-sidra-pass': encodeURIComponent(pass), 'content-type': 'application/json' }, opts.headers || {});
  return fetch(path, opts).then(function (r) {
    return r.json().catch(function () { return {}; }).then(function (d) {
      if (r.status === 401) { showLock(); }
      if (!r.ok) throw new Error(d.error || ('HTTP ' + r.status));
      return d;
    });
  });
}

function save(noTouch) {
  if (!noTouch) mem.updatedAt = Date.now();
  mem.lastSeen = Date.now();
  if (mem.history.length > 400) mem.history = mem.history.slice(-400);
  lsSet('sidra.memory', JSON.stringify(mem));
  // KV free tier has a daily write limit, so uploads are batched.
  if (synced && !saveTimer) saveTimer = setTimeout(pushNow, 20000);
}
function pushNow() {
  clearTimeout(saveTimer); saveTimer = null;
  if (!synced || !pass) return Promise.resolve();
  var body = JSON.stringify(mem);
  return api('/api/memory', { method: 'PUT', body: body, keepalive: body.length < 30000 }).then(function (d) {
    if (d.stale && d.memory) { mem = mergeMemory(mem, sanitize(d.memory)); lsSet('sidra.memory', JSON.stringify(mem)); refreshAll(); }
  }).catch(function (e) { console.warn('sync', e); });
}
function mergeMemory(a, b) {
  if ((a.resetAt || 0) !== (b.resetAt || 0)) return a.resetAt > b.resetAt ? a : b;
  var newer = a.updatedAt >= b.updatedAt ? a : b;
  var older = newer === a ? b : a;
  var seen = {};
  newer.history = older.history.concat(newer.history).filter(function (m) {
    var k = m.at + m.role; if (seen[k]) return false; seen[k] = 1; return true;
  }).sort(function (x, y) { return x.at - y.at; }).slice(-400);
  return newer;
}

/* ============ log ============ */
function bubble(role, text) {
  var d = document.createElement('div');
  d.className = 'msg ' + role; d.dir = 'auto'; d.textContent = text;
  $('log').appendChild(d); $('log').scrollTop = 1e9;
  return d;
}
function note(t) { bubble('sys', t); }
function addHistory(role, text) {
  text = (text || '').trim(); if (!text) return;
  mem.history.push({ role: role, text: text.slice(0, 2000), at: Date.now() });
  save();
}

/* ============ emotions ============ */
function clamp(v, lo, hi) { v = Number(v); if (!isFinite(v)) v = 0; return Math.max(lo, Math.min(hi, v)); }
var METERS = [['bond', '❤️ القرب', '#ff6f91'], ['mood', '😄 المزاج', '#f2b84b'], ['anger', '😡 الغضب', '#ff5a4f'], ['sadness', '😢 الحزن', '#6aa8ff']];
METERS.forEach(function (m) {
  var d = document.createElement('div');
  d.innerHTML = '<div>' + m[1] + ' <b id="v_' + m[0] + '"></b></div><div class="bar"><i id="b_' + m[0] + '" style="background:' + m[2] + '"></i></div>';
  $('meters').appendChild(d);
});
function renderMeters() {
  METERS.forEach(function (m) {
    var v = Math.round(mem.emotions[m[0]]);
    $('v_' + m[0]).textContent = v; $('b_' + m[0]).style.width = v + '%';
    $('b_' + m[0]).parentNode.title = m[0] === 'anger' ? mem.emotions.angerReason : m[0] === 'sadness' ? mem.emotions.sadReason : '';
  });
}
function applyEmotion(a) {
  var e = mem.emotions;
  var dA = clamp(a.anger_delta, -15, 15), dS = clamp(a.sadness_delta, -15, 15);
  e.bond = clamp(e.bond + clamp(a.bond_delta, -15, 15), 0, 100);
  e.mood = clamp(e.mood + clamp(a.mood_delta, -15, 15), 0, 100);
  e.anger = clamp(e.anger + dA, 0, 100);
  e.sadness = clamp(e.sadness + dS, 0, 100);
  if (dA > 0 && a.reason) { e.angerReason = String(a.reason).slice(0, 200); e.angerAt = Date.now(); }
  if (dS > 0 && a.reason) { e.sadReason = String(a.reason).slice(0, 200); e.sadAt = Date.now(); }
  if (a.reconciled) { e.anger = 0; e.sadness = 0; }
  if (e.anger < 5) e.angerReason = '';
  if (e.sadness < 5) e.sadReason = '';
  save(); renderMeters();
}
function dailyDrift() {
  var hours = (Date.now() - (mem.lastSeen || Date.now())) / 3600000;
  if (hours > 12) mem.emotions.mood = Math.round(mem.emotions.mood + (60 - mem.emotions.mood) * 0.3);
}

/* ============ audio context + SFX ============ */
var actx = null, outGain = null, outAnalyser = null, inAnalyser = null;
function audio() {
  if (!actx) {
    actx = new (window.AudioContext || window.webkitAudioContext)();
    outAnalyser = actx.createAnalyser(); outAnalyser.fftSize = 512;
    outGain = actx.createGain(); outGain.connect(outAnalyser); outAnalyser.connect(actx.destination);
    inAnalyser = actx.createAnalyser(); inAnalyser.fftSize = 512;
  }
  if (actx.state === 'suspended') actx.resume();
  return actx;
}
function tone(f0, f1, start, dur, type, vol) {
  var c = audio(), t = c.currentTime + start, o = c.createOscillator(), g = c.createGain();
  o.type = type || 'sine';
  o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.15, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
}
var SFX = {
  giggle: function () { for (var i = 0; i < 5; i++) tone(700 + i * 90, 1100 + i * 90, i * 0.09, 0.08, 'triangle'); },
  bonk: function () { tone(220, 50, 0, 0.25, 'square', 0.25); },
  dizzy: function () { for (var i = 0; i < 6; i++) tone(i % 2 ? 500 : 800, i % 2 ? 800 : 400, 0.2 + i * 0.13, 0.13, 'sine', 0.1); },
  sparkle: function () { [1320, 1760, 2090, 2640].forEach(function (f, i) { tone(f, f, i * 0.07, 0.18, 'sine', 0.08); }); },
  heart: function () { tone(523, 523, 0, 0.18); tone(784, 784, 0.18, 0.3); },
  angry: function () { tone(180, 90, 0, 0.2, 'sawtooth', 0.12); tone(160, 80, 0.22, 0.3, 'sawtooth', 0.12); },
  sleep: function () { tone(520, 180, 0, 0.7, 'sine', 0.1); },
  wake: function () { tone(330, 660, 0, 0.15); tone(660, 990, 0.14, 0.2); },
  beep: function () { tone(880, 880, 0, 0.09, 'square', 0.06); }
};
function sfx(n) { if (mem.settings.sfx && SFX[n]) try { SFX[n](); } catch (e) {} }

/* ============ face engine ============ */
var face = $('face'), fctx = face.getContext('2d');
var oled = document.createElement('canvas'); oled.width = 128; oled.height = 64;
var octx = oled.getContext('2d', { willReadFrequently: true });
var anim = { name: 'neutral', level: 1, until: 0 };
var DUR = { dance: 6000, sleep: 8000, angry: 5000, cry: 5000, thinking: 4000, wink: 1600, surprised: 2200, dizzy: 3500 };
var ANIMS = ['neutral','happy','laugh','heart','blush','wink','dance','cool','surprised','thinking','confused','sad','cry','angry','dizzy','petted','sleep','bored','excited','shy_love'];
var ANIM_SFX = { heart: 'heart', shy_love: 'heart', excited: 'sparkle', happy: 'beep', angry: 'angry', dizzy: 'dizzy', laugh: 'giggle' };

function setAnim(name, level, silent) {
  if (ANIMS.indexOf(name) < 0) return;
  anim = { name: name, level: clamp(level || 1, 1, 3), until: name === 'neutral' ? 0 : performance.now() + (DUR[name] || 3500) };
  if (!silent) sfx(ANIM_SFX[name]);
}
function currentAnim() {
  if (anim.until && performance.now() < anim.until) return anim;
  if (ws === null && !connecting) return { name: 'sleep', level: 1 };
  var e = mem.emotions;
  if (e.anger >= 40) return { name: 'angry', level: e.anger >= 75 ? 2 : 1 };
  if (e.sadness >= 40) return { name: 'sad', level: 1 };
  return { name: 'neutral', level: 1 };
}

function rr(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function heartPath(c, x, y, s) {
  c.beginPath(); c.moveTo(x, y + s * 0.8);
  c.bezierCurveTo(x - s * 1.4, y - s * 0.1, x - s * 0.6, y - s * 1.1, x, y - s * 0.35);
  c.bezierCurveTo(x + s * 0.6, y - s * 1.1, x + s * 1.4, y - s * 0.1, x, y + s * 0.8);
  c.fill();
}
function starPath(c, x, y, s) {
  c.beginPath();
  for (var i = 0; i < 10; i++) {
    var a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? s * 0.45 : s;
    c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  c.closePath(); c.fill();
}
function line(c, pts, w, col) {
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(pts[0], pts[1]);
  for (var i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
  c.stroke();
}

// All face coordinates are centred on (0,0); the screen spans x -115..115, y -72..78.
function drawEye(c, side, a, t, col, skin) {
  var x = side * 52, y = -12, n = a.name;
  c.fillStyle = col; c.strokeStyle = col;
  var blink = (t % 4200) < 130 && (n === 'neutral' || n === 'thinking' || n === 'confused');
  var arc = function (from, to, r, oy) { c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.arc(x, y + oy, r, from, to); c.stroke(); };
  var oval = function (w, h, oy) { c.beginPath(); c.ellipse(x, y + (oy || 0), w, h, 0, 0, 7); c.fill(); };
  if (blink || (n === 'wink' && side === 1)) return line(c, [x - 20, y, x + 20, y], 8, col);
  if (n === 'happy' || n === 'laugh' || n === 'petted' || n === 'dance') return arc(Math.PI, 0, 20, 8);
  if (n === 'sleep') return arc(0, Math.PI, 18, -4);
  if (n === 'heart') return heartPath(c, x, y, 22 + Math.sin(t / 130) * 3);
  if (n === 'excited') return starPath(c, x, y, 26 + Math.sin(t / 100) * 3);
  if (n === 'dizzy') {
    c.lineWidth = 5; c.beginPath();
    for (var i = 0; i < 60; i++) { var an = i / 6 + t / 120 * side, r = i * 0.42; c.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r); }
    return c.stroke();
  }
  if (n === 'cool') {
    c.fillRect(x - 34, y - 17, 68, 12); rr(c, x - 30, y - 12, 60, 30, 12); c.fill();
    if (side === 1) line(c, [-20, y - 11, 20, y - 11], 7, col);
    return;
  }
  if (n === 'surprised') { c.lineWidth = 8; c.beginPath(); c.arc(x, y, 24, 0, 7); c.stroke(); return oval(7, 7); }
  if (n === 'angry') {
    var k = 8 + a.level * 6;
    c.beginPath(); c.moveTo(x - 22, y - (side < 0 ? k : -2) ); c.lineTo(x + 22, y - (side < 0 ? -2 : k));
    c.lineTo(x + 20, y + 18); c.lineTo(x - 20, y + 18); c.closePath(); return c.fill();
  }
  if (n === 'sad' || n === 'cry') {
    c.beginPath(); c.moveTo(x - 20, y + (side < 0 ? 4 : -12)); c.lineTo(x + 20, y + (side < 0 ? -12 : 4));
    c.quadraticCurveTo(x + 22, y + 26, x, y + 26); c.quadraticCurveTo(x - 22, y + 26, x - 20, y + (side < 0 ? 4 : -12)); return c.fill();
  }
  if (n === 'bored') { c.fillRect(x - 20, y - 2, 40, 5); c.beginPath(); c.arc(x, y + 3, 15, 0, Math.PI); return c.fill(); }
  if (n === 'blush' || n === 'shy_love') return arc(Math.PI * 1.1, Math.PI * 1.9, 22, 10);
  if (n === 'thinking') return oval(17, side < 0 ? 14 : 22, -8);
  if (n === 'confused') return oval(side < 0 ? 13 : 21, side < 0 ? 15 : 26);
  oval(skin === 'toon' ? 22 : 18, skin === 'toon' ? 30 : 25);
  if (skin === 'toon') { c.fillStyle = '#fff'; oval(6, 8, -10); c.fillStyle = col; }
}
function drawMouth(c, a, t, level, col) {
  var n = a.name, y = 40;
  c.fillStyle = col;
  if (level > 0.04) { c.beginPath(); c.ellipse(0, y, 18 + level * 8, 4 + level * 24, 0, 0, 7); return c.fill(); }
  var curve = function (depth, w) { c.strokeStyle = col; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(-w, y - depth / 3); c.quadraticCurveTo(0, y + depth, w, y - depth / 3); c.stroke(); };
  if (n === 'laugh' || n === 'excited' || n === 'dance') { c.beginPath(); c.arc(0, y - 6, 24 + (n === 'laugh' ? Math.sin(t / 70) * 4 : 0), 0, Math.PI); return c.fill(); }
  if (n === 'surprised' || n === 'sleep') { c.beginPath(); c.arc(0, y + 4, n === 'sleep' ? 7 + Math.sin(t / 600) * 3 : 13, 0, 7); return c.fill(); }
  if (n === 'sad' || n === 'cry' || n === 'angry') return curve(-18, 26);
  if (n === 'dizzy' || n === 'confused') return line(c, [-30, y, -15, y - 8, 0, y + 6, 15, y - 8, 30, y], 6, col);
  if (n === 'bored' || n === 'thinking') return line(c, [-18, y, 18, y - (n === 'thinking' ? 6 : 0)], 7, col);
  if (n === 'shy_love' || n === 'blush') return curve(10, 14);
  curve(n === 'neutral' ? 14 : 24, n === 'neutral' ? 22 : 30);
}
// Accessories: drawn last with the head transform, so no animation can remove them.
function drawSkin(c, skin, mono) {
  var col = function (x) { return mono ? '#fff' : x; };
  var bow = function (x, y, color) {
    c.fillStyle = col(color);
    [-1, 1].forEach(function (s) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + s * 38, y - 22); c.lineTo(x + s * 38, y + 22); c.closePath(); c.fill(); });
    c.beginPath(); c.arc(x, y, 10, 0, 7); c.fill();
  };
  var lashes = function () {
    [-1, 1].forEach(function (s) { for (var i = 0; i < 3; i++) line(c, [s * (64 + i * 6), -34 + i * 8, s * (80 + i * 7), -44 + i * 9], 4, col('#8ff7ff')); });
  };
  var cheeks = function (color) {
    c.fillStyle = color; [-1, 1].forEach(function (s) { c.beginPath(); c.ellipse(s * 84, 30, 17, 9, 0, 0, 7); c.fill(); });
  };
  if (skin === 'scarred') { line(c, [58, -112, 92, -48], 6, col('#c96f5c')); [0.25, 0.5, 0.75].forEach(function (p) { var x = 58 + 34 * p, y = -112 + 64 * p; line(c, [x - 9, y + 5, x + 9, y - 5], 4, col('#c96f5c')); }); }
  if (skin === 'girl1') { lashes(); if (!mono) cheeks('rgba(255,110,150,.55)'); }
  if (skin === 'girl2') { bow(84, -112, '#ff5d8f'); lashes(); }
  if (skin === 'girl3') { c.fillStyle = col('#ff6f91'); heartPath(c, -100, -106, 22); heartPath(c, -62, -126, 13); heartPath(c, 118, 66, 11); if (!mono) cheeks('rgba(255,111,145,.4)'); }
  if (skin === 'toon') { line(c, [-78, -62, -34, -68], 9, col('#ffffff')); line(c, [78, -62, 34, -68], 9, col('#ffffff')); }
  if (skin === 'cyber') {
    c.fillStyle = mono ? 'rgba(0,0,0,0)' : 'rgba(255,40,160,.28)'; rr(c, -124, -46, 248, 62, 18); c.fill();
    c.strokeStyle = col('#ff4fc3'); c.lineWidth = 5; c.stroke();
  }
  if (skin === 'neoncat') {
    [-1, 1].forEach(function (s) { line(c, [s * 128, -78, s * 120, -168, s * 48, -122], 10, col('#b96bff')); for (var i = 0; i < 2; i++) line(c, [s * 98, 30 + i * 16, s * 152, 22 + i * 26], 3, col('#b96bff')); });
  }
  if (skin === 'gamer') {
    c.strokeStyle = col('#46d17c'); c.lineWidth = 16; c.beginPath(); c.arc(0, -10, 154, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
    c.fillStyle = col('#46d17c'); rr(c, -168, -52, 32, 90, 14); c.fill(); rr(c, 136, -52, 32, 90, 14); c.fill();
    line(c, [-152, 34, -120, 104, -62, 108], 7, col('#46d17c')); c.beginPath(); c.arc(-58, 108, 10, 0, 7); c.fill();
  }
  if (skin === 'royal') {
    c.fillStyle = col('#f6c445'); c.beginPath(); c.moveTo(-62, -112); c.lineTo(-70, -178); c.lineTo(-30, -142); c.lineTo(0, -188); c.lineTo(30, -142); c.lineTo(70, -178); c.lineTo(62, -112); c.closePath(); c.fill();
    if (!mono) { c.fillStyle = '#e8456b'; c.beginPath(); c.arc(0, -134, 9, 0, 7); c.fill(); }
  }
}
function drawParticles(c, a, t, mono) {
  var n = a.name, col = function (x) { return mono ? '#fff' : x; };
  var f = function (i, p) { return ((t / p + i / 3) % 1); };
  c.textAlign = 'center';
  for (var i = 0; i < 3; i++) {
    var p = f(i, 1800);
    if (n === 'sleep') { c.fillStyle = col('#9db4ff'); c.font = 'bold ' + (18 + p * 22) + 'px sans-serif'; c.fillText('Z', 100 + p * 55, -80 - p * 90); }
    if (n === 'heart' || n === 'shy_love' || n === 'petted') { c.fillStyle = col('#ff6f91'); heartPath(c, -130 + i * 130, 60 - p * 190, 13 * (1 - p) + 4); }
    if (n === 'excited' || n === 'happy' || n === 'dance') { c.fillStyle = col('#ffd24a'); starPath(c, [-150, 150, 130][i], [-60, -90, 90][i], 6 + 9 * Math.abs(Math.sin(t / 250 + i * 2))); }
    if (n === 'cry') { c.fillStyle = col('#6ac8ff'); [-1, 1].forEach(function (s) { c.beginPath(); c.ellipse(s * 62, 14 + p * 110, 6, 10, 0, 0, 7); c.fill(); }); }
    if (n === 'dizzy') { var an = t / 300 + i * 2.1; c.fillStyle = col('#ffd24a'); starPath(c, Math.cos(an) * 110, -138 + Math.sin(an) * 22, 14); }
  }
  c.font = 'bold 54px sans-serif';
  if (n === 'thinking') { c.fillStyle = col('#8ff7ff'); for (var j = 0; j <= Math.floor(t / 400) % 3; j++) { c.beginPath(); c.arc(108 + j * 24, -108 - j * 16, 6 + j * 3, 0, 7); c.fill(); } }
  if (n === 'confused') { c.fillStyle = col('#ffd24a'); c.fillText('?', 134, -100); }
  if (n === 'surprised') { c.fillStyle = col('#ffd24a'); c.fillText('!', 134, -100); }
  if (n === 'angry') for (var k = 0; k < a.level; k++) {
    var x = 118 - k * 250 + (k === 2 ? 440 : 0), y = -108 + (k === 2 ? 30 : 0);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (s) { line(c, [x + s[0] * 18, y + s[1] * 5, x + s[0] * 5, y + s[1] * 5, x + s[0] * 5, y + s[1] * 18], 6, col('#ff5a4f')); });
  }
  if ((n === 'blush' || n === 'shy_love') && !mono) { c.fillStyle = 'rgba(255,100,130,.6)'; [-1, 1].forEach(function (s) { c.beginPath(); c.ellipse(s * 82, 28, 22, 11, 0, 0, 7); c.fill(); }); }
}
function motion(a, t) {
  var m = { x: 0, y: Math.sin(t / 700) * 4, r: 0, s: 1 };
  if (a.name === 'dance') { m.x = Math.sin(t / 180) * 34; m.y = -Math.abs(Math.sin(t / 180)) * 22; m.r = Math.sin(t / 180) * 0.18; }
  if (a.name === 'laugh') m.y = Math.sin(t / 55) * 7;
  if (a.name === 'excited') m.y = -Math.abs(Math.sin(t / 140)) * 26;
  if (a.name === 'angry') m.x = Math.sin(t / 30) * a.level * 3;
  if (a.name === 'dizzy') { m.r = Math.sin(t / 250) * 0.2; m.x = Math.cos(t / 250) * 14; }
  if (a.name === 'petted') { m.s = 1 + Math.sin(t / 140) * 0.025; m.y = 8; }
  if (a.name === 'shy_love') m.r = 0.1 + Math.sin(t / 500) * 0.04;
  if (a.name === 'confused') m.r = -0.12;
  if (a.name === 'surprised') m.s = 1.05;
  if (a.name === 'sleep') { m.y = Math.sin(t / 1100) * 7 + 6; m.r = 0.05; }
  if (a.name === 'bored' || a.name === 'sad') m.y = 10;
  return m;
}
function drawBody(c, skin, t) {
  var g = c.createLinearGradient(0, -130, 0, 130);
  g.addColorStop(0, skin === 'neoncat' ? '#3a2b5c' : skin === 'cyber' ? '#4a5468' : '#fbf3e4');
  g.addColorStop(1, skin === 'neoncat' ? '#1d1433' : skin === 'cyber' ? '#232a38' : '#d8c7a8');
  // ears
  c.fillStyle = '#1f9c8b'; rr(c, -156, -34, 26, 72, 12); c.fill(); rr(c, 130, -34, 26, 72, 12); c.fill();
  // antenna with a sidr leaf
  line(c, [0, -122, 4, -150], 7, '#8a7a55');
  c.save(); c.translate(4, -150); c.rotate(-0.5 + Math.sin(t / 600) * 0.12);
  c.fillStyle = '#3fbf6f'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(10, -30, 44, -20); c.quadraticCurveTo(30, 10, 0, 0); c.fill();
  line(c, [2, -2, 34, -16], 2, '#1f7a45'); c.restore();
  c.fillStyle = g; rr(c, -140, -122, 280, 240, 92); c.fill();
  c.fillStyle = '#0a1420'; rr(c, -116, -76, 232, 158, 58); c.fill();
}
function renderFace(t, mouthLevel) {
  var a = currentAnim(), m = motion(a, t), skin = mem.settings.skin;
  if (mem.settings.oled) {
    octx.setTransform(1, 0, 0, 1, 0, 0); octx.fillStyle = '#000'; octx.fillRect(0, 0, 128, 64);
    var tall = ['scarred', 'girl2', 'girl3', 'neoncat', 'gamer', 'royal'].indexOf(skin) >= 0, k = (tall ? 0.23 : 0.34) * m.s;
    octx.translate(64 + m.x * 0.15, (tall ? 44 : 33) + m.y * 0.1); octx.rotate(m.r); octx.scale(k, k);
    drawEye(octx, -1, a, t, '#fff', skin); drawEye(octx, 1, a, t, '#fff', skin);
    drawMouth(octx, a, t, mouthLevel, '#fff'); drawSkin(octx, skin, true); drawParticles(octx, a, t, true);
    var img = octx.getImageData(0, 0, 128, 64), d = img.data;
    for (var i = 0; i < d.length; i += 4) { var on = d[i] + d[i + 1] + d[i + 2] > 270; d[i] = d[i + 1] = d[i + 2] = on ? 255 : 0; d[i + 3] = 255; }
    octx.putImageData(img, 0, 0);
    fctx.setTransform(1, 0, 0, 1, 0, 0); fctx.fillStyle = '#000'; fctx.fillRect(0, 0, 800, 800);
    fctx.imageSmoothingEnabled = false; fctx.drawImage(oled, 16, 208, 768, 384);
    return;
  }
  fctx.setTransform(2, 0, 0, 2, 0, 0); fctx.clearRect(0, 0, 400, 400);
  fctx.translate(200 + m.x, 224 + m.y); fctx.rotate(m.r); fctx.scale(m.s, m.s);
  drawBody(fctx, skin, t);
  var col = a.name === 'angry' ? '#ff6b5e' : skin === 'neoncat' ? '#d79bff' : skin === 'royal' ? '#ffd873' : '#5ff0da';
  fctx.shadowColor = col; fctx.shadowBlur = 18;
  drawEye(fctx, -1, a, t, col, skin); drawEye(fctx, 1, a, t, col, skin); drawMouth(fctx, a, t, mouthLevel, col);
  fctx.shadowBlur = 0;
  drawSkin(fctx, skin, false); drawParticles(fctx, a, t, false);
}

var wave = $('wave'), wctx = wave.getContext('2d'), wbuf = new Uint8Array(512);
function rms(an) {
  an.getByteTimeDomainData(wbuf); var s = 0;
  for (var i = 0; i < wbuf.length; i++) { var v = (wbuf[i] - 128) / 128; s += v * v; }
  return Math.sqrt(s / wbuf.length);
}
var mouth = 0;
function frame(t) {
  var speaking = isSpeaking();
  var level = speaking && outAnalyser ? Math.min(1, rms(outAnalyser) * 5) : 0;
  mouth += (level - mouth) * 0.45;
  renderFace(t, mouth);
  wctx.clearRect(0, 0, 600, 60);
  var an = speaking ? outAnalyser : (micStream ? inAnalyser : null);
  if (an) {
    an.getByteTimeDomainData(wbuf);
    wctx.strokeStyle = speaking ? '#35d0ba' : '#f2b84b'; wctx.lineWidth = 2; wctx.beginPath();
    for (var i = 0; i < wbuf.length; i++) wctx.lineTo(i * 600 / wbuf.length, 30 + (wbuf[i] - 128) * 0.6);
    wctx.stroke();
  }
  requestAnimationFrame(frame);
}

/* ============ playback of model speech ============ */
var sources = [], nextTime = 0;
function isSpeaking() { return !!actx && sources.length > 0; }
function b64ToBytes(b) { var s = atob(b), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
function playChunk(b64, rate) {
  var c = audio(), bytes = b64ToBytes(b64), view = new DataView(bytes.buffer), n = bytes.length >> 1;
  if (!n) return;
  var buf = c.createBuffer(1, n, rate), ch = buf.getChannelData(0);
  for (var i = 0; i < n; i++) ch[i] = view.getInt16(i * 2, true) / 32768;
  var src = c.createBufferSource(); src.buffer = buf; src.connect(outGain);
  nextTime = Math.max(nextTime, c.currentTime + 0.05); src.start(nextTime); nextTime += buf.duration;
  sources.push(src);
  src.onended = function () { var i = sources.indexOf(src); if (i >= 0) sources.splice(i, 1); lastActivity = Date.now(); };
}
function stopPlayback() { sources.forEach(function (s) { try { s.onended = null; s.stop(); } catch (e) {} }); sources = []; nextTime = 0; }

/* ============ microphone ============ */
var micStream = null, micNodes = [], micStarting = false, micToken = 0, workletReady = null;
var WORKLET = [
  'class Pcm extends AudioWorkletProcessor{',
  ' constructor(){super();this.r=sampleRate/16000;this.pos=0;this.out=new Int16Array(1600);this.n=0;}',
  ' process(inputs){var c=inputs[0]&&inputs[0][0];if(!c)return true;',
  '  while(this.pos<c.length){var i=Math.floor(this.pos),f=this.pos-i;var a=c[i],b=i+1<c.length?c[i+1]:a;',
  '   var v=Math.max(-1,Math.min(1,a+(b-a)*f));this.out[this.n++]=v*32767;this.pos+=this.r;',
  '   if(this.n===1600){this.port.postMessage(this.out.buffer.slice(0));this.n=0;}}',
  '  this.pos-=c.length;return true;}}',
  'registerProcessor("sidra-pcm",Pcm);'
].join('\n');
function bytesToB64(u) { var s = ''; for (var i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); }
function startMic() {
  if (micStream || micStarting) return;
  micStarting = true; var token = ++micToken, c = audio();
  if (!workletReady) workletReady = c.audioWorklet.addModule(URL.createObjectURL(new Blob([WORKLET], { type: 'application/javascript' })));
  workletReady.then(function () {
    return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } });
  }).then(function (stream) {
    micStarting = false;
    if (token !== micToken || !micWanted()) { stream.getTracks().forEach(function (t) { t.stop(); }); return updateListening(); }
    micStream = stream;
    var src = c.createMediaStreamSource(stream), node = new AudioWorkletNode(c, 'sidra-pcm'), sink = c.createGain();
    sink.gain.value = 0;
    node.port.onmessage = function (e) {
      if (ready && micWanted()) send({ realtimeInput: { audio: { data: bytesToB64(new Uint8Array(e.data)), mimeType: 'audio/pcm;rate=16000' } } });
    };
    src.connect(inAnalyser); src.connect(node); node.connect(sink); sink.connect(c.destination);
    micNodes = [src, node, sink];
  }).catch(function (e) {
    micStarting = false; note('المايك مش متاح: ' + e.message + ' (تقدر تكتب بدل الكلام)');
    micDenied = true;
  });
}
function stopMic() {
  micToken++; micStarting = false;
  if (!micStream) return;
  micStream.getTracks().forEach(function (t) { t.stop(); }); micStream = null;
  micNodes.forEach(function (n) { try { n.disconnect(); } catch (e) {} }); micNodes = [];
  if (ready) send({ realtimeInput: { audioStreamEnd: true } });
}

/* ============ live session ============ */
var ws = null, ready = false, connecting = false, gen = 0, resumeHandle = '', retries = 0;
var privacy = false, micDenied = false, queue = [], lastActivity = Date.now(), proactiveCount = 0;
var userTurn = null, modelTurn = null, talkWindow = false, talkTimer = null;

function micWanted() { return !!ws && !privacy && !micDenied && (!mediaPlaying() || talkWindow); }
function send(o) { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); }
function sendText(t) { if (ready) send({ realtimeInput: { text: t } }); else queue.push(t); }
function event(t) { if (ws) sendText('[حدث: ' + t + ']'); }

// Single place that decides whether the model mic or the wake-word listener runs.
function updateListening() {
  var mic = micWanted();
  if (mic) { stopRecognizer(); if (ready) startMic(); }
  else { stopMic(); if (mem.settings.wake || privacy || mediaPlaying()) startRecognizer(); else stopRecognizer(); }
  renderStatus();
}
function renderStatus() {
  var t = 'في وضع الانتظار';
  if (connecting) t = 'بتصحى...';
  else if (privacy) t = '🔒 وضع الخصوصية — قول «يا سدرة»';
  else if (ws && mediaPlaying() && !talkWindow) t = 'بتشغل صوت — قول «يا سدرة»';
  else if (ws) t = micDenied ? 'متصلة (كتابة بس)' : 'سمعاك';
  else if (mem.settings.wake && recWanted) t = 'مستنية «يا سدرة»';
  $('status').textContent = t; $('status').className = ws ? 'live' : '';
  $('talkBtn').textContent = ws || connecting ? '⏹️ اقفلي' : '🎙️ ابدئي الكلام';
  $('muteBtn').className = privacy ? 'on' : '';
  $('wakeBtn').className = mem.settings.wake ? 'on' : '';
  $('oledBtn').className = mem.settings.oled ? 'on' : '';
}

function connect(opts) {
  opts = opts || {};
  if (ws || connecting) return;
  if (!pass) return showLock();
  connecting = true; var my = ++gen; audio(); renderStatus();
  api('/api/token', { method: 'POST', body: JSON.stringify({
    model: mem.settings.model, voice: mem.settings.voice, memory: mem,
    resumeHandle: opts.resume ? resumeHandle : '', localTime: new Date().toLocaleString('ar-EG')
  }) }).then(function (d) {
    if (my !== gen) return;
    var url = WS_BASE + 'BidiGenerateContentConstrained?access_token=' + encodeURIComponent(d.token);
    var sock = new WebSocket(url);
    ws = sock;
    var chain = Promise.resolve();
    sock.onopen = function () { send({ setup: d.setup }); };
    sock.onmessage = function (e) {
      // Blob frames are read asynchronously, so keep them in order.
      chain = chain.then(function () { return typeof e.data === 'string' ? e.data : e.data.text(); }).then(function (txt) {
        if (my !== gen) return;
        onServer(JSON.parse(txt), opts);
      }).catch(function (err) { console.error(err); });
    };
    sock.onclose = function (e) { if (my === gen) onClosed(e); };
  }).catch(function (e) {
    if (my !== gen) return;
    connecting = false; queue = []; note('مقدرتش أتصل: ' + e.message); updateListening();
  });
}
function onServer(m, opts) {
  if (m.setupComplete) {
    ready = true; connecting = false; lastActivity = Date.now(); proactiveCount = 0;
    if (anim.name === 'sleep') anim.until = 0;
    if (!opts.resume) sfx('wake');
    queue.splice(0).forEach(function (t) { send({ realtimeInput: { text: t } }); });
    if (opts.greet) event(opts.greet);
    updateListening();
  }
  var sc = m.serverContent;
  if (sc) {
    retries = 0;
    if (sc.interrupted) stopPlayback();
    if (sc.inputTranscription && sc.inputTranscription.text) {
      if (!userTurn) userTurn = { el: bubble('user', ''), text: '' };
      userTurn.text += sc.inputTranscription.text; userTurn.el.textContent = userTurn.text;
      lastActivity = Date.now(); proactiveCount = 0; extendTalk();
    }
    if (sc.outputTranscription && sc.outputTranscription.text) {
      if (!modelTurn) modelTurn = { el: bubble('model', ''), text: '' };
      modelTurn.text += sc.outputTranscription.text; modelTurn.el.textContent = modelTurn.text; $('log').scrollTop = 1e9;
    }
    if (sc.modelTurn && sc.modelTurn.parts) sc.modelTurn.parts.forEach(function (p) {
      if (p.inlineData && p.inlineData.data) {
        var r = /rate=(\d+)/.exec(p.inlineData.mimeType || '');
        playChunk(p.inlineData.data, r ? Number(r[1]) : 24000); lastActivity = Date.now(); extendTalk();
      }
    });
    if (sc.turnComplete || sc.interrupted) finishTurn();
  }
  if (m.toolCall) (m.toolCall.functionCalls || []).forEach(runTool);
  if (m.sessionResumptionUpdate && m.sessionResumptionUpdate.resumable) resumeHandle = m.sessionResumptionUpdate.newHandle || resumeHandle;
  if (m.goAway) { disconnect({ keep: true }); connect({ resume: true }); }
}
function finishTurn() {
  if (userTurn) addHistory('user', userTurn.text);
  if (modelTurn) addHistory('model', modelTurn.text);
  userTurn = null; modelTurn = null;
}
function onClosed(e) {
  var wasReady = ready;
  ws = null; ready = false; connecting = false; finishTurn(); stopMic();
  if (wasReady && resumeHandle && retries < 2 && !mediaPlaying()) { retries++; updateListening(); return connect({ resume: true }); }
  resumeHandle = '';
  note('الجلسة اتقفلت' + (e && e.reason ? ': ' + e.reason : ''));
  queue = []; updateListening(); extractNow();
}
// keep=true: we are about to reconnect, so keep the resume handle and skip extraction.
function disconnect(opts) {
  opts = opts || {};
  gen++; var s = ws; ws = null; ready = false; connecting = false;
  if (s) try { s.close(); } catch (e) {}
  finishTurn(); stopMic(); stopPlayback();
  if (!opts.keep) { resumeHandle = ''; queue = []; retries = 0; updateListening(); extractNow(); }
}
function goToSleep() { privacy = false; disconnect(); setAnim('sleep', 1, true); sfx('sleep'); }
function setPrivacy(on) {
  privacy = on; if (on) stopPlayback();
  if (on && !(window.SpeechRecognition || window.webkitSpeechRecognition)) note('المتصفح ده مافيهوش «يا سدرة»، افتح المايك من زرار الميوت.');
  updateListening();
}
function restartSession() {
  var live = ws || connecting; resumeHandle = '';
  if (live) { disconnect({ keep: true }); connect({ greet: 'صوتك أو الموديل اتغير دلوقتي. قولي جملة قصيرة تأكدي بيها.' }); }
}

/* ============ memory extraction ============ */
var extracting = false;
function extractNow() {
  var fresh = mem.history.filter(function (m) { return m.at > mem.extractedAt; });
  if (extracting || !pass || fresh.filter(function (m) { return m.role === 'user'; }).length < 2) return pushNow();
  extracting = true;
  var until = fresh[fresh.length - 1].at, resetAt = mem.resetAt;
  var transcript = fresh.slice(-120).map(function (m) { return (m.role === 'user' ? 'USER: ' : 'SIDRA: ') + m.text; }).join('\n');
  return api('/api/extract', { method: 'POST', body: JSON.stringify({ transcript: transcript, profile: mem.profile }) }).then(function (d) {
    if (resetAt !== mem.resetAt) return;
    if (d.name) mem.profile.name = d.name;
    ['traits', 'likes', 'dislikes', 'facts'].forEach(function (k) { (d[k] || []).forEach(function (v) { addUnique(mem.profile[k], v); }); });
    if (d.summary) mem.summaries = mem.summaries.concat({ at: Date.now(), text: new Date().toLocaleDateString('ar-EG') + ': ' + d.summary }).slice(-30);
    mem.extractedAt = until; save(); return pushNow();
  }).catch(function (e) { console.warn('extract', e); }).then(function () { extracting = false; });
}
function addUnique(arr, v) {
  v = String(v || '').trim().slice(0, 200);
  if (v && arr.indexOf(v) < 0) arr.push(v);
  if (arr.length > 40) arr.shift();
}

/* ============ tools ============ */
function runTool(call) {
  var a = call.args || {}, name = call.name;
  var reply = function (result, scheduling) {
    send({ toolResponse: { functionResponses: [{ id: call.id, name: name, response: { result: result, scheduling: scheduling || 'WHEN_IDLE' } }] } });
  };
  if (name === 'set_animation') { setAnim(a.name, a.intensity); return reply('ok', 'SILENT'); }
  if (name === 'update_emotion') { applyEmotion(a); return reply('ok', 'SILENT'); }
  if (name === 'remember') {
    if (a.name) mem.profile.name = String(a.name).slice(0, 60);
    [['trait', 'traits'], ['like', 'likes'], ['dislike', 'dislikes'], ['fact', 'facts']].forEach(function (p) { if (a[p[0]]) addUnique(mem.profile[p[1]], a[p[0]]); });
    save(); return reply('saved', 'SILENT');
  }
  if (name === 'switch_voice' || name === 'switch_model') {
    var key = name === 'switch_voice' ? 'voice' : 'model';
    var sel = $(key + 'Sel');
    var ok = Array.prototype.some.call(sel.options, function (o) { return o.value === a[key]; });
    if (!ok) return reply('not available', 'INTERRUPT');
    mem.settings[key] = a[key]; sel.value = a[key]; save(); note('بغير ' + (key === 'voice' ? 'الصوت' : 'الموديل') + ' لـ ' + a[key]);
    return setTimeout(restartSession, 300);
  }
  if (name === 'play_quran') {
    return playQuran(a.surah, a.reciter).then(function (r) { reply('playing ' + r, 'SILENT'); }, function (e) { reply('error: ' + e.message, 'INTERRUPT'); });
  }
  if (name === 'play_youtube') {
    return playYouTube(a.query).then(function (r) { reply('playing ' + r, 'SILENT'); }, function (e) { reply('error: ' + e.message, 'INTERRUPT'); });
  }
  if (name === 'media_control') { mediaControl(a.action); return reply('ok', 'SILENT'); }
  if (name === 'go_to_sleep') { reply('ok', 'SILENT'); return setTimeout(goToSleep, 1200); }
  if (name === 'privacy_mute') { reply('ok', 'SILENT'); return setPrivacy(true); }
  reply('unknown tool', 'INTERRUPT');
}

/* ============ media player (independent from the AI session) ============ */
var quranEl = $('quran'), yt = null, ytState = 'idle', volume = 1, mediaKind = '';
function mediaPlaying() { return (mediaKind === 'quran' && !quranEl.paused) || (mediaKind === 'yt' && ytState === 'playing'); }
function applyVolume() {
  var v = talkWindow ? volume * 0.12 : volume;
  quranEl.volume = v;
  if (yt && yt.setVolume) yt.setVolume(Math.round(v * 100));
}
function showMedia(kind, title) {
  mediaKind = kind; $('mediaCard').hidden = false; $('mediaTitle').textContent = title;
  quranEl.hidden = kind !== 'quran'; $('ytBox').hidden = kind !== 'yt';
}
function stopMedia() {
  mediaKind = ''; ytState = 'idle'; quranEl.pause(); quranEl.removeAttribute('src'); quranEl.load();
  if (yt && yt.stopVideo) yt.stopVideo();
  $('mediaCard').hidden = true; endTalk();
}
function mediaControl(action) {
  if (action === 'stop') return stopMedia();
  if (action === 'pause') { quranEl.pause(); if (yt && yt.pauseVideo) yt.pauseVideo(); }
  if (action === 'resume') { if (mediaKind === 'quran') quranEl.play().catch(function () {}); else if (yt) yt.playVideo(); }
  if (action === 'louder') volume = Math.min(1, volume + 0.2);
  if (action === 'quieter') volume = Math.max(0.1, volume - 0.2);
  applyVolume();
}
function afterSpeech(fn) { setTimeout(fn, actx ? Math.max(0, nextTime - actx.currentTime) * 1000 + 200 : 0); }
function playQuran(surah, reciter) {
  return api('/api/quran?surah=' + encodeURIComponent(surah || '') + '&reciter=' + encodeURIComponent(reciter || '')).then(function (d) {
    if (d.error) throw new Error(d.error);
    stopMedia(); talkWindow = false;
    var title = 'سورة ' + d.surahName + ' — ' + d.reciterName;
    showMedia('quran', title); quranEl.src = d.url; applyVolume();
    afterSpeech(function () {
      if (mediaKind !== 'quran') return;
      quranEl.play().catch(function () { note('دوس تشغيل على المشغل عشان المتصفح يسمح بالصوت'); });
    });
    return title;
  });
}
var ytApi = null;
function loadYT() {
  if (!ytApi) ytApi = new Promise(function (res, rej) {
    window.onYouTubeIframeAPIReady = res;
    var s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api';
    s.onerror = function () { ytApi = null; rej(new Error('YouTube blocked')); };
    document.head.appendChild(s);
  });
  return ytApi;
}
function playYouTube(query) {
  return api('/api/youtube?q=' + encodeURIComponent(query || '')).then(function (d) {
    if (d.error) throw new Error(d.error);
    return loadYT().then(function () {
      stopMedia(); talkWindow = false; showMedia('yt', d.title);
      if (yt) { yt.loadVideoById(d.videoId); applyVolume(); }
      else yt = new YT.Player('ytPlayer', { videoId: d.videoId, playerVars: { autoplay: 1, playsinline: 1, rel: 0 }, events: {
        onReady: function (e) { applyVolume(); e.target.playVideo(); },
        onStateChange: function (e) {
          ytState = e.data === 1 || e.data === 3 ? 'playing' : e.data === 0 ? 'ended' : 'paused';
          if (e.data === 0) mediaControl('stop'); else updateListening();
        }
      } });
      return d.title;
    });
  });
}
quranEl.onplay = quranEl.onpause = function () { updateListening(); };
quranEl.onended = stopMedia;
quranEl.onerror = function () { if (mediaKind === 'quran' && quranEl.getAttribute('src')) { note('ملف التلاوة مش راضي يشتغل'); stopMedia(); } };

// While media plays, «يا سدرة» or the talk button lowers the volume and opens the mic for a short while.
function openTalk() {
  if (!mediaPlaying()) return;
  talkWindow = true; applyVolume(); extendTalk();
}
function extendTalk() {
  if (!talkWindow) return;
  clearTimeout(talkTimer); talkTimer = setTimeout(function () { if (isSpeaking()) return extendTalk(); endTalk(); }, 9000);
}
function endTalk() { clearTimeout(talkTimer); talkWindow = false; applyVolume(); updateListening(); }

/* ============ wake word ============ */
var Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
var rec = null, recWanted = false, recTimer = null;
function norm(s) { return String(s).toLowerCase().replace(/[\u064B-\u065F]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي'); }
// "يا" is required: the word sidra alone also appears in the Quran.
var WAKE = /(^|\s)(يا\s*(سدره|سدرا|سيدره|سيدرا|صدره|سدر)|ya\s*s(i|e|ee)dra)(\s|$)/;
var STOP = /((وقف|وقفي|اقفل|اقفلي)\s*(ال)?(قران|شغل|تشغيل|فيديو|يوتيوب|اغنيه)|stop\s*(the\s*)?(quran|music|video|youtube))/;
function startRecognizer() {
  recWanted = true;
  if (!Rec || rec) return;
  var r = new Rec(); rec = r; r.lang = 'ar-EG'; r.continuous = true; r.interimResults = true;
  r.onresult = function (e) {
    for (var i = e.resultIndex; i < e.results.length; i++) {
      var t = norm(e.results[i][0].transcript);
      if (mediaKind && STOP.test(t)) { stopMedia(); sfx('beep'); return r.abort(); }
      if (WAKE.test(t)) { r.abort(); return onWake(); }
    }
  };
  r.onerror = function (e) {
    if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { recWanted = false; mem.settings.wake = false; note('المتصفح مانع التعرف على الصوت'); }
  };
  r.onend = function () {
    if (rec !== r) return;
    rec = null; clearTimeout(recTimer);
    if (recWanted) recTimer = setTimeout(startRecognizer, 600);
  };
  try { r.start(); } catch (e) { rec = null; recTimer = setTimeout(startRecognizer, 1500); }
}
function stopRecognizer() { recWanted = false; clearTimeout(recTimer); if (rec) { var r = rec; rec = null; try { r.abort(); } catch (e) {} } }
function onWake() {
  privacy = false; micDenied = false; sfx('wake'); setAnim('happy', 1, true);
  openTalk();
  if (!ws && !connecting) connect({ greet: 'صاحبك نادى «يا سدرة». ردي رد قصير جداً.' });
  else { event('صاحبك نادى عليكي'); updateListening(); }
}

/* ============ sensors ============ */
var lastSensor = 0;
function sensor(kind) {
  var now = Date.now(), quiet = now - lastSensor < 4000; lastSensor = now;
  if (kind === 'pet') {
    sfx('giggle'); setAnim('petted', 1, true);
    if (!quiet) { applyEmotion({ bond_delta: 2, mood_delta: 4, anger_delta: -2 }); event('صاحبك طبطب على راسك (حساس اللمس)'); }
  } else {
    var hard = mem.emotions.anger >= 30;
    sfx('bonk'); setTimeout(function () { sfx('dizzy'); }, 150);
    setAnim(hard ? 'angry' : 'dizzy', mem.emotions.anger >= 60 ? 3 : 2, true);
    if (!quiet) { applyEmotion({ anger_delta: 8, mood_delta: -5, reason: 'اتخبطت خبطة جامدة' }); event('اتخبطتي خبطة جامدة (حساس الحركة)'); }
  }
  lastActivity = now;
}

/* ============ proactive mode ============ */
setInterval(function () {
  if (!ready || !mem.settings.proactive || privacy || mediaPlaying() || isSpeaking() || document.hidden) return;
  var idle = Date.now() - lastActivity;
  if (idle > 40000 && proactiveCount < 2) {
    proactiveCount++; lastActivity = Date.now();
    event('صاحبك ساكت بقاله شوية. افتحي موضوع خفيف أو اطمني عليه بجملة واحدة');
  } else if (idle > 180000 && proactiveCount >= 2) { goToSleep(); note('نامت عشان مفيش حد بيرد'); }
}, 5000);

/* ============ UI wiring ============ */
function fill(sel, items) {
  sel.textContent = '';
  items.forEach(function (it) { var o = document.createElement('option'); o.value = it[0]; o.textContent = it[1]; sel.appendChild(o); });
}
fill($('skinSel'), SKINS);
fill($('animSel'), ANIMS.map(function (a) { return [a, a]; }));
function refreshAll() {
  renderMeters();
  $('skinSel').value = mem.settings.skin;
  if ($('modelSel').options.length) { $('modelSel').value = mem.settings.model; $('voiceSel').value = mem.settings.voice; }
  $('proactiveChk').checked = mem.settings.proactive; $('sfxChk').checked = mem.settings.sfx;
  renderStatus();
}
function showLock(msg) { $('lock').hidden = false; $('lockErr').textContent = msg || ''; }

function boot() {
  if (!pass) return showLock();
  api('/api/config').then(function (cfg) {
    fill($('modelSel'), cfg.models.map(function (m) { return [m.id, m.label]; }));
    fill($('voiceSel'), cfg.voices.map(function (v) { return [v, v]; }));
    $('lock').hidden = true; lsSet('sidra.pass', pass);
    return api('/api/memory');
  }).then(function (d) {
    if (d.memory) mem = mergeMemory(mem, sanitize(d.memory));
    synced = true; dailyDrift(); save(true); refreshAll();
    $('log').textContent = '';
    mem.history.slice(-30).forEach(function (m) { bubble(m.role, m.text); });
    if (mem.settings.wake) updateListening();
    extractNow();
  }).catch(function (e) { showLock(e.message); });
}

$('lockForm').onsubmit = function (e) { e.preventDefault(); pass = $('passInput').value; audio(); boot(); };
$('talkBtn').onclick = function () {
  sfx('beep');
  if ((ws || connecting) && !(mediaPlaying() && !talkWindow)) return goToSleep();
  privacy = false; micDenied = false; openTalk();
  if (ws) return updateListening();
  connect({ greet: 'صاحبك فتح المحادثة. سلمي عليه بجملة قصيرة.' });
};
$('muteBtn').onclick = function () { sfx('beep'); setPrivacy(!privacy); };
$('wakeBtn').onclick = function () {
  if (!Rec) return note('المتصفح ده مش بيدعم التعرف على الصوت. جرب Chrome.');
  audio(); mem.settings.wake = !mem.settings.wake; save(); sfx('beep'); updateListening();
};
$('oledBtn').onclick = function () { mem.settings.oled = !mem.settings.oled; save(); renderStatus(); };
$('petBtn').onclick = function () { sensor('pet'); };
$('bumpBtn').onclick = function () { sensor('bump'); };
face.onclick = function () { sensor('pet'); };
$('stopMediaBtn').onclick = stopMedia;
$('textForm').onsubmit = function (e) {
  e.preventDefault();
  var t = $('textInput').value.trim(); if (!t) return;
  $('textInput').value = ''; finishTurn(); bubble('user', t);
  lastActivity = Date.now(); proactiveCount = 0;
  // Connect first: the token request carries memory, and this message is sent separately.
  if (!ws && !connecting) connect({});
  addHistory('user', t); sendText(t);
};
$('settingsBtn').onclick = function () { $('drawer').hidden = false; };
$('closeDrawer').onclick = function () { $('drawer').hidden = true; };
$('modelSel').onchange = function () { mem.settings.model = this.value; save(); restartSession(); };
$('voiceSel').onchange = function () { mem.settings.voice = this.value; save(); restartSession(); };
$('skinSel').onchange = function () { mem.settings.skin = this.value; save(); sfx('sparkle'); };
$('animSel').onchange = function () { setAnim(this.value, 3); };
$('proactiveChk').onchange = function () { mem.settings.proactive = this.checked; save(); };
$('sfxChk').onchange = function () { mem.settings.sfx = this.checked; save(); };
$('exportBtn').onclick = function () {
  var a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(mem, null, 2)], { type: 'application/json' }));
  a.download = 'sidra-memory.json'; a.click();
};
$('importBtn').onclick = function () { $('importFile').click(); };
$('importFile').onchange = function () {
  var f = this.files[0]; this.value = ''; if (!f) return;
  f.text().then(function (t) {
    var data = JSON.parse(t);
    if (data.version !== 1 || !data.profile || !data.emotions) throw new Error('ده مش ملف ذاكرة سدرة');
    if (!confirm('ده هيستبدل الذاكرة الحالية. نكمل؟')) return;
    disconnect({ keep: true });
    mem = sanitize(data); mem.resetAt = mem.updatedAt = Date.now();
    lsSet('sidra.memory', JSON.stringify(mem));
    return pushNow().then(function () { location.reload(); });
  }).catch(function (e) { alert(e.message); });
};
$('resetBtn').onclick = function () {
  if (!confirm('هتمسح كل الذاكرة والمشاعر وتبدأ من الأول. متأكد؟')) return;
  disconnect({ keep: true }); stopMedia();
  mem = freshMemory(Date.now()); lsSet('sidra.memory', JSON.stringify(mem));
  pushNow().then(function () { location.reload(); });
};
$('logoutBtn').onclick = function () { pushNow().then(function () { lsDel('sidra.pass'); lsDel('sidra.memory'); synced = false; location.reload(); }); };
document.addEventListener('visibilitychange', function () { if (document.hidden && saveTimer) pushNow(); });

refreshAll();
requestAnimationFrame(frame);
boot();
})();
</script>
</body>
</html>`;

export default function renderUI() {
  return PAGE;
}
