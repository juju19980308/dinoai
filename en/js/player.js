/* DINO百科520 單一課程播放器
 * 網址：player.html?id=<編號>，讀取 lessons/<編號>/lesson.json（DATA、SEGQ、QZ_ZH、VOCAB）
 * 另外讀 lessons/<編號>/_build/（build_site.py 從該課 index.html 抽出的圖片、字卡、配對遊戲與場景動畫）。
 * 沒有場景動畫時，改用「米克說故事」通用動畫，仍是一句話＝一個動畫步驟。
 * 頂層名稱沿用自然課範本，讓範本格式的 SCENES 程式可以直接放進來執行。 */
'use strict';
// ================= core helpers（沿用範本） =================
var $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
// ---- 版本：繁體 tw／簡體 cn／英文 en（各版本網站的 js/lang.js 設定 window.SITE_LANG） ----
var SITE_LANG = window.SITE_LANG || 'tw';
var EN = SITE_LANG === 'en', MODE = 'zh', ZHV = 't';
var PI = EN ? 1 : 0, SI = EN ? 0 : 1; // 資料是 [中文, 英文]：主要語言 PI、第二語言 SI
var L = (zh, en) => EN ? en : zh;
var LT = (zh, en) => EN ? en : zh, LTw = LT, wt = s => esc(s), tz = () => '', tzn = () => '', tzb = () => '';
var trOn = () => false;
var ZHLANG = EN ? 'en-US' : SITE_LANG === 'cn' ? 'zh-CN' : 'zh-TW'; // 主要語言（sayZH 念主要語言）
var SECLANG = EN ? 'zh-TW' : 'en-US'; // 第二語言
var esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
var shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
var pick = a => a[Math.random() * a.length | 0];
function bag(arr) { let b = []; return () => { if (!b.length) b = shuffle(arr); return b.pop(); }; }

// ---- 課程資料（載入後填入） ----
var LESSON_ID = new URLSearchParams(location.search).get('id') || decodeURIComponent(location.hash.slice(1)) || '';
var BASE = 'lessons/' + encodeURIComponent(LESSON_ID) + '/';
var DATA = [], SEGQ = [], QZ_ZH = [], VOCAB = [], DEF_ZH = {}, KW_ZH = [], KW_EN = [];
var ZH_CARDS = null, ZH_CARD_GROUPS = null, G_PAIRS = null, GROW = null, GAME_TAB = ['🎮 Match-Up', '🎮 Match-Up'];
var QUIZ_NAME = ['🏆 Challenge', '🏆 Challenge'], QUIZ_INTRO = ['Get a sticker for each correct answer.', '', ''];
var IMGS = {}, AR = {}, ANIM = null, APP_TITLE_ZH = '', HOME_SUB_ZH = '';
var TOPIC = null, GRADE = 'mid', CHAR = null, AUDIO_INDEX = null, HAS_SCENES = false;
var STICKERS = ['🦴', '🦕', '🦖', '🥚', '🐚', '🪨', '🌿', '💎', '⭐', '🏆'];

// ---- sound ----
var AC = null; function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } return AC; }
function tone(f, d, type = 'sine', v = .18, t0 = 0) { const a = ac(); if (!a) return; const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, a.currentTime + t0); g.gain.exponentialRampToValueAtTime(.001, a.currentTime + t0 + d); o.connect(g); g.connect(a.destination); o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + d + .05); }
var SFX = { ok() { tone(660, .15, 'triangle'); tone(990, .25, 'triangle', .18, .12); }, no() { tone(200, .3, 'sawtooth', .12); }, pop() { tone(880, .08, 'square', .08); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, .3, 'triangle', .16, i * .13)); } };

// ---- 語音：有正式錄音（lessons/<編號>/audio/index.json）就播錄音，否則用瀏覽器語音 ----
var VOICES = [];
function loadV() { try { VOICES = speechSynthesis.getVoices(); } catch (e) { } }
if ('speechSynthesis' in window) { loadV(); speechSynthesis.onvoiceschanged = loadV; }
function voiceFor(lang) {
  const exact = VOICES.filter(v => v.lang.replace('_', '-').toLowerCase() === lang.toLowerCase());
  if (lang === 'zh-TW' && !exact.length) { const t = VOICES.find(v => /zh[-_](TW|HK|Hant)/i.test(v.lang)); if (t) return t; }
  return exact[0] || VOICES.find(v => v.lang.slice(0, 2) === lang.slice(0, 2));
}
var ttsTok = 0, AUD = null;
function clipFor(text, lang) {
  if (!AUDIO_INDEX) return null; const k = (lang.startsWith('en') ? 'en' : 'zh') + '|';
  const t = text.trim(), b = t.replace(/[。！？.!?]$/, '');
  return AUDIO_INDEX[k + t] || AUDIO_INDEX[k + b] || AUDIO_INDEX[k + b + '。'] || AUDIO_INDEX[k + b + '？'] || AUDIO_INDEX[k + b + '！'] || null;
}
function speak(text, lang, rate = 1, onend) {
  ttsTok++; const my = ttsTok; let done = false; const fin = () => { if (done || my !== ttsTok) return; done = true; onend && onend(); };
  text = String(text).replace(/[\u{1F300}-\u{1FAFF}☀-➿]/gu, '').replace(/_{2,}/g, lang.startsWith('en') ? ' blank ' : ' blank ').replace(/[《》「」]/g, '').trim();
  // 整句有錄音就播整句；沒有的話（例如「答對了！」＋解說）拆成小句，有錄音的播錄音，其餘用瀏覽器語音
  let parts = [text];
  if (AUDIO_INDEX && !clipFor(text, lang)) {
    const ps = text.split(/(?<=[！？。：!?:])/).map(x => x.trim()).filter(Boolean);
    if (ps.length > 1 && ps.some(x => clipFor(x, lang))) parts = ps;
  }
  const step = i => { if (my !== ttsTok) return; if (i >= parts.length) { fin(); return; } speakOne(parts[i], lang, rate, my, () => step(i + 1)); };
  step(0);
}
function speakOne(text, lang, rate, my, next) {
  let gone = false; const go = () => { if (gone || my !== ttsTok) return; gone = true; next(); };
  const est = (lang.startsWith('en') ? text.split(/\s+/).length * 420 : text.length * 260) / rate + 600;
  const clip = clipFor(text, lang);
  if (clip) {
    try { if (AUD) AUD.pause(); AUD = new Audio(BASE + 'audio/' + clip); AUD.playbackRate = rate; AUD.onplaying = () => mouth(true); AUD.onpause = () => mouth(false); AUD.onended = () => { mouth(false); setTimeout(go, 120); }; AUD.onerror = () => browserSay(text, lang, rate, est, go); AUD.play().catch(() => browserSay(text, lang, rate, est, go)); return; } catch (e) { }
  }
  browserSay(text, lang, rate, est, go);
}
function browserSay(text, lang, rate, est, go) {
  if (!('speechSynthesis' in window) || window.__MUTE) { setTimeout(go, est); return; }
  if (!VOICES.length) loadV();
  try {
    speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = lang; const v = voiceFor(lang); if (v) u.voice = v; u.rate = rate;
    u.onstart = () => mouth(true); u.onend = () => { mouth(false); go(); }; u.onerror = () => { mouth(false); setTimeout(go, est); }; speechSynthesis.speak(u);
    setTimeout(go, VOICES.length ? est * 2 + 2500 : est); // 保險：語音沒回應時照字數往下走
  } catch (e) { setTimeout(go, est); }
}
function mouth(on) { if (typeof talkStart !== 'function' || curTab !== 'video' || !stage) return; on ? talkStart() : talkStop(); }
function stopSpeak() { mouth(false); ttsTok++; try { speechSynthesis.cancel(); } catch (e) { } if (AUD) { AUD.pause(); AUD = null; } }
var sayEN = (t, r = .9, cb) => speak(t, 'en-US', r, cb), sayZH = (t, r = 1, cb) => speak(t, ZHLANG, r, cb);
var saySec = (t, r = .9, cb) => speak(t, SECLANG, r, cb), sayTW = (t, r = .9, cb) => speak(t, 'zh-TW', r, cb);
var sayL = (t, cb) => sayZH(t, 1, cb);
function spkBtn(text, lang) { return `<button class="spk" data-say="${esc(text)}" data-lang="${lang}">🔊</button>`; }
document.addEventListener('click', e => { const b = e.target.closest('[data-say]'); if (b) { e.stopPropagation(); b.dataset.lang === 'en' ? sayEN(b.dataset.say) : b.dataset.lang === 'tw' ? sayTW(b.dataset.say) : sayZH(b.dataset.say); } });
function wrapEN(s, kws) { return esc(s).replace(/[A-Za-z]+(?:-[A-Za-z]+)?(?:'s)?/g, m => { const k = kws && kws.includes(m.toLowerCase()); return k ? `<span class="kw">${m}</span>` : m; }); }
function hlZH(s) {
  let out = esc(s); if (!KW_ZH.length) return out; const ks = KW_ZH.slice().sort((a, b) => b.length - a.length);
  const alt = ks.map(k => esc(k).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  const re = EN ? new RegExp('\\b(' + alt + ')\\b', 'gi') : new RegExp('(' + alt + ')', 'g'); return out.replace(re, '<span class="kw">$1</span>');
}
function imgTag(k, attrs = '') { return IMGS[k] ? `<img src="${IMGS[k]}" alt="" ${attrs}>` : ''; }
function toast(html, ms = 3500) { const t = $('#toast'); t.innerHTML = html; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), ms); }

// ---- 學習紀錄（同範本）＋ 化石 ----
var RKEY = '';
function recGet() { try { return JSON.parse(ScienceStorage.getItem(RKEY)) || {}; } catch (e) { return {}; } }
function recSet(r) { try { ScienceStorage.setItem(RKEY, JSON.stringify(r)); } catch (e) { } }
function recAdd(kind, score, total, extra) {
  const r = recGet(); const k = r[kind] || (r[kind] = { n: 0, best: 0, last: 0, c: 0, t: 0, hist: [] });
  k.n++; k.last = score; k.best = Math.max(k.best, score); if (total) { k.c += score; k.t += total; } k.hist.push({ s: score, tot: total || 0, d: Date.now() }); k.hist = k.hist.slice(-10);
  if (extra && extra.wrong) { r.wrong = r.wrong || {}; extra.wrong.forEach(t => r.wrong[t] = (r.wrong[t] || 0) + 1); } recSet(r);
  if (kind === 'video') progress({ video: true });
  if (kind === 'quiz') progress({ quiz: score });
}
function progress(patch) {
  const fresh = Dino.update(LESSON_ID, GRADE, patch);
  if (fresh) {
    SFX.win(); const n = Dino.fossils(GRADE), d = Dino.dinoProgress(n);
    toast(`<div style="font-size:54px">🦴</div><b>You got 1 fossil!</b><br>${esc(Dino.gradeOf(GRADE).label)} album: ${n} fossils` + (d.have === 0 && d.dinos > 0 ? `<br>🎉 You built dinosaur #${d.dinos}!` : `<br>${d.need - d.have} more to build the next dinosaur`), 6000);
    sayZH('Great job! You got a fossil!');
  } else if (patch.video && !Dino.lesson(LESSON_ID).fossil) {
    toast(`🎬 You finished the video!<br>Get ${Dino.PASS} right in the Challenge to win a fossil 🦴`);
  } else if (patch.quiz != null && patch.quiz >= Dino.PASS && !Dino.lesson(LESSON_ID).video) {
    toast('🏆 Challenge passed!<br>Finish the video to win a fossil 🦴');
  }
  updInfo();
}
function updInfo() {
  const l = Dino.lesson(LESSON_ID);
  $('#hbInfo').innerHTML = `${esc(LESSON_ID)}${TOPIC ? ' | ' + esc(TOPIC.gradeLabel) : ''}　${l.video ? '🎬✓' : '🎬'} ${l.quizBest >= Dino.PASS ? '🏆✓' : '🏆'} ${l.fossil ? '🦴 Fossil won' : ''}`;
}

// ================= tabs =================
var TABS = [['video', '🎬 Video'], ['read', '📖 Read'], ['vocab', '🔤 Words'], ['quiz', '🏆 Challenge'], ['game', '🎮 Game'], ['rec', '📊 My Progress']];
var curTab = 'video', qz = null;
function go(t) {
  const again = curTab === t; curTab = t; $$('nav button').forEach(b => b.classList.toggle('on', b.dataset.t === t)); $$('main section').forEach(s => s.classList.toggle('on', s.id === 't_' + t));
  $('#vdet').style.display = 'none'; if (t !== 'video') vPause(); if (t !== 'game' && window.gStop) gStop(true); stopSpeak(); $('#pop').style.display = 'none';
  if (t === 'read' && !window._rdR) { window._rdR = 1; renderRead(); } if (t === 'vocab' && !window._rdV) { window._rdV = 1; renderVocab(); } if (t === 'rec') renderRec(); if (t === 'quiz' && (again || !qz)) quizHome(); if (t === 'game') gHome(); if (t === 'video') fitStage();
}

// ================= video player（沿用範本） =================
var stage = null;
function isFS() { return document.body.classList.contains('pfs') || !!(document.fullscreenElement || document.webkitFullscreenElement); }
function fitStage() {
  const wrap = $('#stageWrap'), w = wrap.clientWidth, h = wrap.clientHeight;
  if (isFS()) { const s = Math.min(w / 1600, h / 1000), x = (w - 1600 * s) / 2, y = (h - 1000 * s) / 2; stage.style.transform = `translate(${x}px,${y}px) scale(${s})`; $('#sub').style.fontSize = Math.max(16, 1600 * s * 0.034) + 'px'; }
  else { stage.style.transform = `scale(${w / 1600})`; $('#sub').style.fontSize = Math.max(15, w * 0.034) + 'px'; }
}
/* 全螢幕：能用瀏覽器全螢幕就用；手機（iPhone）或嵌在頁面裡不允許時，改成「鋪滿畫面」模式 */
function pseudoFS(on) { document.body.classList.toggle('pfs', on); $('#bFull').textContent = on ? '✕' : '⛶'; $('#fsBar').hidden = !on; $('#fsHint').hidden = !(on && innerHeight > innerWidth); setTimeout(fitStage, 60); }
function toggleFS() {
  if (document.body.classList.contains('pfs')) return pseudoFS(false);
  if (document.fullscreenElement || document.webkitFullscreenElement) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
  const w = $('#stageWrap'), req = w.requestFullscreen || w.webkitRequestFullscreen;
  const small = matchMedia('(pointer:coarse)').matches;
  if (!req || small) return pseudoFS(true);
  try { const r = req.call(w); if (r && r.catch) r.catch(() => pseudoFS(true)); } catch (e) { pseudoFS(true); }
}
var V = { seg: 0, sent: -1, playing: false, rate: 1, tok: 0, steps: [], tdone: false, mode: 'all', qc: 0, qt: 0 };
var SPEEDS = [['Slow', .75], ['Normal', 1], ['Fast', 1.25]];
var subOn = true, enOn = false;
function segUI() { $$('#segbar div').forEach((d, i) => { d.className = i < V.seg ? 'done' : i === V.seg ? 'cur' : ''; }); $('#segName').textContent = `${V.seg + 1} / ${DATA.length}　${DATA[V.seg].t[PI]}`; }
var SUBT = []; function subStop() { SUBT.forEach(clearTimeout); SUBT = []; }
function subChunks(t) {
  if (EN) { // 英文：照字數切，每段約 6～9 個字
    const w = t.split(/\s+/).filter(Boolean), out = []; let cur = [];
    w.forEach(x => { cur.push(x); if (cur.join(' ').length >= 34 || /[.!?,;:]$/.test(x) && cur.join(' ').length >= 18) { out.push(cur.join(' ')); cur = []; } });
    if (cur.length) { if (cur.length <= 2 && out.length) out[out.length - 1] += ' ' + cur.join(' '); else out.push(cur.join(' ')); }
    return out.length ? out : [t];
  }
  const max = 15; const parts = t.split(/(?<=[，、；：。！？])/).filter(x => x.trim());
  const out = []; let cur = ''; const push = () => { if (cur.trim()) out.push(cur.trim()); cur = ''; };
  parts.forEach(p => {
    if ((cur + p).length <= max) { cur += p; return; } push();
    if (p.length <= max) { cur = p; return; }
    for (let i = 0; i < p.length; i += max) { const seg = p.slice(i, i + max); if (seg.length <= 3 && out.length) { out[out.length - 1] += seg; } else { push(); cur = seg; } }
  });
  push(); for (let i = out.length - 1; i > 0; i--) { if (out[i].length <= 3 && (out[i - 1] + out[i]).length <= max + 4) { out[i - 1] += out[i]; out.splice(i, 1); } }
  return out.length ? out : [t];
}
function showSub(t, run) {
  subStop(); const ch = subChunks(t); const r = V.rate;
  const draw = c => { $('#sub').innerHTML = hlZH(c); }; draw(ch[0]); if (!run) return;
  const dur = c => (EN ? c.split(/\s+/).length * 380 : c.replace(/[，、；：。！？「」]/g, '').length * 260) / r; let acc = 0;
  ch.forEach((c, i) => { if (!i) return; acc += dur(ch[i - 1]); SUBT.push(setTimeout(() => draw(c), acc)); });
}
function setEnLine(en) { $('#subTr').innerHTML = enOn && en ? esc(en) + ' 🔊' : ''; $('#subTr').onclick = () => en && saySec(en); }
function setSub(i) { const s = DATA[V.seg].s[i]; if (!s) { subStop(); $('#sub').innerHTML = ''; setEnLine(''); return; } showSub(s[PI], V.playing); setEnLine(s[SI]); }
function loadSeg(i) { V.seg = Math.max(0, Math.min(DATA.length - 1, i)); V.sent = -1; V.tdone = false; V.tok++; stopSpeak(); buildScene(V.seg); segUI(); setTitleSub(); const q = $('#vq'); if (q) { q.style.display = 'none'; q.innerHTML = ''; } }
function setTitleSub() { const t = DATA[V.seg].t; showSub(t[PI], false); setEnLine(t[SI]); }
function runStep(i) { const f = V.steps[i]; if (f) try { f(); } catch (e) { console.error(e); } }

// ---- 講到哪張圖，哪張圖放大（強調）：每一句新出現的圖片會放大、發光，其他圖稍微變淡 ----
function focusable(e) {
  if (!e || !e.classList || e._nofocus) return false; // _nofocus：場景上有疊色條等，不放大
  if (e.classList.contains('lens')) return true;
  if (e.tagName !== 'IMG' || !e.classList.contains('sp')) return false;
  const k = e._k || ''; return !/^(mike_|bg_|strata_)/.test(k) && (e._w || 0) < 1100 && (e._h || 0) < 800;
}
function baseScale(e) { if (e._bs == null) { const v = (e.style.scale || '1 1').split(/\s+/).map(Number); e._bs = [v[0] || 1, v[1] == null || isNaN(v[1]) ? (v[0] || 1) : v[1]]; } return e._bs; }
function unfocus(e) { if (!e.classList.contains('focus')) return; e.classList.remove('focus'); const b = baseScale(e); e.style.scale = b[0] + ' ' + b[1]; }
function focusOn(e) {
  if (!focusable(e) || !e.isConnected) return;
  stage.querySelectorAll('.focus').forEach(x => x !== e && unfocus(x));
  const b = baseScale(e), f = e.classList.contains('lens') ? 1.08 : 1.12; e.style.scale = (b[0] * f) + ' ' + (b[1] * f); e.classList.add('focus');
  const others = [...stage.querySelectorAll('img.sp:not(.hid),.lens:not(.hid)')].filter(x => x !== e && focusable(x));
  others.forEach(x => x.classList.add('dimmed')); e.classList.remove('dimmed');
}
(function () { // 圖片出現時自動強調（show 是場景程式用來讓圖片出現的函式）
  const _show = show;
  show = function (e, d = 0) {
    const r = _show(e, d);
    if (e && !Array.isArray(e) && focusable(e)) { const v = e._v || 0; later(d + 30, () => { if ((e._v || 0) === v) focusOn(e); }); }
    return r;
  };
})();

// ---- 米克：講話時嘴巴一張一合，開心時拍翅膀（像簡單 GIF） ----
// 共用素材在 characters/mike/frames/，寫在 character.json：
//   talk：每個姿勢的嘴型，由閉到開，例如 mike_front: [mike_front_m0, mike_front_m1, mike_front]
//   flap：拍翅的格子，由收到開，例如 [mike_front, mike_wing_1, mike_wing_2, mike_wing_3]
// 沒有嘴型圖的姿勢不動嘴；沒有拍翅圖時用正面↔開心圖暫代
function curMike() { return [...stage.querySelectorAll('img.sp')].find(e => /^mike_/.test(e._k || '') && !e.classList.contains('hid')) || null; }
// 先把米克的動作圖都載入好，還沒載好的圖不拿來換（避免網路慢時閃一下空白或變形）
var PRE = {};
function preload(k) { if (!IMGS[k] || PRE[k]) return; const im = new Image(); im.decoding = 'async'; im.src = IMGS[k]; PRE[k] = im; }
function ready(k) { if (!IMGS[k]) return false; const im = PRE[k]; return !im || (im.complete && im.naturalWidth > 0); }
function talkFrames(k) { const t = CHAR && CHAR.talk && CHAR.talk[k]; const f = t ? t.filter(x => IMGS[x] && ready(x)) : []; return f.length >= 2 ? f : null; }
var TALK = { on: false, t: 0, lv: 0 };
function talkStart() { TALK.on = true; clearTimeout(TALK.t); talkTick(); }
function talkStop() { TALK.on = false; clearTimeout(TALK.t); const m = curMike(); if (m) { const f = talkFrames(m._k); if (!m._flap) m.src = f ? IMGS[f[0]] : IMGS[m._k]; m.classList.remove('talking'); } }
function talkTick() {
  if (!TALK.on) return; const m = curMike(); let ms = 120;
  if (m && !m._flap) {
    const f = talkFrames(m._k);
    if (f) { // 嘴型隨機跳，但不會連續兩次一樣，偶爾閉一下嘴，像真的在講話
      const n = f.length; let lv; do { lv = Math.random() < .25 ? 0 : 1 + (Math.random() * (n - 1) | 0); } while (lv === TALK.lv && n > 1);
      TALK.lv = lv; m.src = IMGS[f[lv]]; ms = 90 + Math.random() * 90;
    } // 沒有嘴型圖的姿勢（例如開心大笑、側面、背面）就不動嘴，避免看起來在抖
  }
  TALK.t = setTimeout(talkTick, ms);
}
function flap(m, times = 3, end) {
  if (!m || m._flap) return;
  let fr = (CHAR && CHAR.flap || []).filter(x => IMGS[x] && ready(x));
  if (fr.length >= 3) fr = fr.concat(fr.slice(1, -1).reverse()); // 收→開→收，來回
  else if (IMGS.mike_happy && IMGS.mike_front) fr = ['mike_front', 'mike_happy']; else return;
  // 拍翅中場景若換了姿勢，記下來，拍完換成那個姿勢（不會卡在舊姿勢）
  m._flap = true; m._fin = end || m._k; m.classList.add('flapping'); const total = fr.length * times, gap = fr.length > 2 ? 85 : 170; let n = 1;
  const put = k => { m._inFlap = true; mkSet(m, k); m._inFlap = false; };
  const step = () => { if (!m.isConnected) { m._flap = false; return; } if (n > total) { put(m._fin); m._flap = false; setTimeout(() => m.classList.remove('flapping'), 50); return; } put(fr[n % fr.length]); n++; setTimeout(step, gap); };
  step();
}
function mkSet(m, k) { // 換米克的圖（維持高度與位置）；拍翅圖比原圖大，照 character.json 的 box 放
  if (m._mh) {
    const f = CHAR && CHAR.frames && CHAR.frames[k], b = f && f.box;
    if (b) { const u = m._mh / b[5]; m.style.width = b[2] * u + 'px'; m.style.left = (m._x - b[4] * u / 2 + b[0] * u) + 'px'; m.style.top = (m._y - m._mh / 2 + b[1] * u) + 'px'; }
    else { const h = m._mh, w = h / ar(k); m.style.width = w + 'px'; m.style.left = (m._x - w / 2) + 'px'; m.style.top = (m._y - h / 2) + 'px'; }
  }
  setK(m, k);
}
// 場景切到「開心」時自動拍翅膀
var _setK = setK;
setK = function (e, k) { if (e._flap && !e._inFlap && /^mike_/.test(k)) { e._fin = k; return; } const was = e._k; _setK(e, k); if (k === 'mike_happy' && was !== k && !e._flap && /^mike_/.test(was || '')) setTimeout(() => flap(e, 3, 'mike_happy'), 0); };
function nextSent() {
  const my = V.tok;
  if (V.sent < 0 && !V.tdone) { V.tdone = true; setTitleSub(); const t = DATA[V.seg].t; speak(t[PI], ZHLANG, V.rate, () => setTimeout(() => { if (my === V.tok && V.playing) nextSent(); }, 500)); return; }
  V.sent++; const d = DATA[V.seg];
  if (V.sent >= d.s.length) {
    if (V.mode === 'seg') { V.playing = false; $('#bPlay').textContent = '▶'; showVQ(V.seg); return; }
    if (V.seg < DATA.length - 1) { setTimeout(() => { if (my !== V.tok || !V.playing) return; loadSeg(V.seg + 1); nextSent(); }, 900); }
    else { V.playing = false; $('#bPlay').textContent = '▶'; recAdd('video', 1); } return;
  }
  setSub(V.sent); runStep(V.sent); const s = d.s[V.sent];
  speak(s[PI], ZHLANG, V.rate, () => { if (my !== V.tok || !V.playing) return; setTimeout(() => { if (my === V.tok && V.playing) nextSent(); }, 450); });
}
function vPlay() { ac(); if (V.playing) return; V.playing = true; $('#bPlay').textContent = '⏸'; if (V.sent < 0 || V.sent >= DATA[V.seg].s.length) { loadSeg(V.seg); nextSent(); } else { V.tok++; V.sent--; nextSent(); } }
function vPause() { subStop(); V.playing = false; V.tok++; stopSpeak(); $('#bPlay').textContent = '▶'; }
new MutationObserver(() => { const f = $('#fsPlay'); if (f) f.textContent = $('#bPlay').textContent; }).observe(document.getElementById('bPlay'), { childList: true });
function modeLbl() { $('#bMode').textContent = V.mode === 'all' ? '📺 Play all' : '📑 Part by part + quiz'; }
function showVQ(i) {
  const el = $('#vq'); el.style.display = 'block';
  qCard(el, i, nx => {
    const last = i >= DATA.length - 1;
    nx.innerHTML = `<button class="btn gray" id="vqAgain">🔁 Watch this part again</button>` + (last ? `<span class="big" style="font-size:18px">🎉 All done! ${V.qc} / ${V.qt} correct</span>` : `<button class="btn" id="vqNext">Next part ➜</button>`);
    $('#vqAgain').onclick = () => { loadSeg(i); vPlay(); };
    if (last) { recAdd('video', 1); if (V.qt) recAdd('segq', V.qc, V.qt); } else $('#vqNext').onclick = () => { loadSeg(i + 1); vPlay(); };
  }, ok => { V.qt++; if (ok) V.qc++; });
  el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}
// 每段小問題卡（SEGQ：第 0 個選項是正確答案，顯示時打亂）
function qCard(el, i, after, onAns) {
  const Q = SEGQ[i]; if (!Q) { el.style.display = 'none'; after && setTimeout(() => { el.style.display = 'block'; el.innerHTML = '<div class="vqc"><div class="vqn"></div></div>'; after(el.querySelector('.vqn')); }); return; }
  const n = Q.o.length, ord = shuffle([...Array(n).keys()]);
  el.innerHTML = `<div class="vqc"><div class="vqh">❓ Think about it <button class="spk" data-say="${esc(Q.q[PI])}" data-lang="zh">🔊</button></div>
 <div class="vqq">${esc(Q.q[PI])}</div><div class="vqo">${ord.map((o, j) => `<div class="orow"><button class="opt" data-o="${o}"><span class="lt">${'ABCD'[j]}</span><span>${esc(Q.o[o][PI])}</span></button></div>`).join('')}</div><div class="vqf"></div><div class="vqn"></div></div>`;
  sayL(Q.q[PI]);
  el.querySelectorAll('.opt').forEach(b => b.onclick = () => {
    if (el.dataset.done === '1') return; el.dataset.done = '1'; const o = +b.dataset.o, ok = o === 0;
    el.querySelectorAll('.opt').forEach(x => { x.disabled = true; if (+x.dataset.o === 0) x.classList.add('ok'); }); if (!ok) b.classList.add('no');
    ok ? SFX.ok() : SFX.no(); onAns && onAns(ok);
    const f = el.querySelector('.vqf'); f.className = 'vqf fb ' + (ok ? 'ok' : 'no');
    f.innerHTML = `<b>${ok ? 'Correct!' : 'Not quite. The answer is: ' + esc(Q.o[0][PI])}</b><br>${esc(Q.e[PI])} <button class="spk" data-say="${esc(Q.e[PI])}" data-lang="zh">🔊</button>`;
    setTimeout(() => sayL(Q.e[PI]), 450); after && after(el.querySelector('.vqn'));
  });
  el.dataset.done = '0';
}
window.__seek = i => { vPause(); loadSeg(i); DATA[i].s.forEach((_, k) => { V.sent = k; runStep(k); }); setSub(DATA[i].s.length - 1); };

// ================= 場景：課程自己的 SCENES，或「米克說故事」通用動畫 =================
function buildScene(i) {
  clearScene();
  let steps = null;
  if (HAS_SCENES && typeof SCENES !== 'undefined' && SCENES[i]) { try { steps = SCENES[i](); } catch (e) { console.error('SCENES[' + i + ']', e); clearScene(); } }
  V.steps = steps || autoScene(i);
}
// --- 米克（恐龍主角）---
function mikeState(name) {
  if (!CHAR) return null; const st = CHAR.states[name] || CHAR.states.normal; const p = CHAR.poses[st.pose];
  return { src: 'characters/mike/' + p.src, face: st.face && CHAR.faces[st.face] ? 'characters/mike/' + CHAR.faces[st.face].src : null, w: p.w, h: p.h, facing: p.facing };
}
function mike(x, y, h, state) {
  if (!CHAR) return null;
  const box = el('div', 'mike hid', { left: x + 'px', top: y + 'px', height: h + 'px', zIndex: 9 });
  box.innerHTML = '<img class="mk-body" alt=""><img class="mk-face" alt="" hidden>';
  box._set = s => { const m = mikeState(s); if (!m) return; const b = box.querySelector('.mk-body'); b.src = m.src; b.style.height = (h * m.h / CHAR.referenceHeightPx) + 'px';
    b.style.scale = (m.facing === 'right') ? '-1 1' : '1 1'; const f = box.querySelector('.mk-face'); f.hidden = !m.face; if (m.face) f.src = m.face;
    box.classList.remove('mk-pop'); void box.offsetWidth; box.classList.add('mk-pop'); box._state = s; };
  box._set(state || 'normal'); bob(box, 8, 2.2); return box;
}
var FIELD_BG = {
  'Future Tech & Digital Skills': ['#dbeafe', '#eef4ff'], 'Food & Everyday Science': ['#fff1d6', '#fffaf0'], 'Family, Feelings & Me': ['#ffe4ec', '#fff5f8'],
  'Money & Economics': ['#e6f6d9', '#f5fbef'], 'Citizenship, Law & Global Issues': ['#e8e4ff', '#f6f4ff'], 'Careers, Art & Design': ['#ffe9dc', '#fff6f0'],
  'Nature Science & Space': ['#d9f0ff', '#f0f9ff'], 'Living Things & Evolution': ['#dcf5e3', '#f2fbf4']
};
// 句子裡出現的關鍵詞 → 字卡（有圖用圖）
function cardsIn(text) {
  const out = [], seen = new Set();
  const add = (w, img, en) => { if (!w || seen.has(w) || !text.includes(w)) return; seen.add(w); out.push({ w, img, en }); };
  (ZH_CARDS || []).forEach(c => add(c.w, c.img));
  (VOCAB || []).forEach(v => { (String(v.zh || '').split(/[；;、／/]/)).forEach(z => add(z.trim(), v.img, v.w)); });
  KW_ZH.forEach(k => add(k));
  return out.sort((a, b) => text.indexOf(a.w) - text.indexOf(b.w)).slice(0, 3);
}
function autoState(si, k, s) {
  const a = ANIM && ANIM[si] && ANIM[si][k]; if (a && a.mike) return a.mike;
  if (si === 0 && k === 0) return 'happy';
  if (/[？?]$/.test(s)) return 'thinking';
  if (/還在研究|不知道|不確定/.test(s)) return 'dontknow';
  if (/！$/.test(s)) return pick(['surprised', 'happy', 'proud']);
  if (si === DATA.length - 1 && k === DATA[si].s.length - 1) return 'encourage';
  return ['explain', 'normal', 'analyze', 'explain'][k % 4];
}
function autoScene(i) {
  const d = DATA[i], bg = FIELD_BG[TOPIC && TOPIC.field] || ['#e3f4dc', '#f3faef'];
  plainBg(bg[0], bg[1]);
  for (let n = 0; n < 6; n++) { const b = el('div', 'bubbleDeco', { left: (n * 290 + 40) + 'px', top: (n % 2 ? 640 : 120) + 'px', width: (120 + n * 18) + 'px', height: (120 + n * 18) + 'px', animationDelay: (-n) + 's' }); }
  title(i, 90);
  const mk = mike(1110, 230, 560, i === 0 ? 'happy' : 'normal'); if (mk) show(mk, 200);
  let cur = [];
  return d.s.map((s, k) => () => {
    gone(cur); cur = [];
    const text = s[0], a = (ANIM && ANIM[i] && ANIM[i][k]) || {};
    if (mk) mk._set(autoState(i, k, text));
    const cards = a.img ? [{ w: a.label || '', img: a.img }] : cardsIn(text);
    const withImg = cards.filter(c => c.img && IMGS[c.img]);
    if (withImg.length) {
      const n = withImg.length, W = n === 1 ? 520 : n === 2 ? 380 : 290;
      withImg.forEach((c, j) => { const x = n === 1 ? 520 : 170 + W / 2 + j * (W + 40) * (n === 2 ? 1 : .95);
        const im = sp(c.img, x, 470, W * .9, { z: 6 }); show(im, j * 350); cur.push(im);
        if (c.w) { const t = tx(esc(c.w), x, 470 + W * .9 * ar(c.img) / 2 + 50, 46, '#e8590c'); show(t, j * 350 + 250); cur.push(t); } });
    } else {
      const box = el('div', 'saycard hid', {}); box.innerHTML = `<div class="sc-n">${k + 1}</div><div class="sc-t">${hlZH(text)}</div>` + (cards.length ? `<div class="sc-k">${cards.map(c => `<span>${esc(c.w)}</span>`).join('')}</div>` : '');
      show(box, 80); cur.push(box);
    }
    if (a.text) { const t = tx(esc(a.text), 520, 820, 50, '#1f6f43'); show(t, 600); cur.push(t); }
    if (si_isLast(i, k)) confetti(40);
  });
}
function si_isLast(i, k) { return i === DATA.length - 1 && k === DATA[i].s.length - 1; }

// ================= 句子閱讀（沿用範本） =================
var readTok = 0;
function renderRead() {
  const el = $('#t_read');
  el.innerHTML = `<div class="card"><div class="row"><button class="btn" id="rAll">▶ Read all (to the end)</button><button class="btn gray" id="rStop">⏹ Stop</button><button class="btn b" id="rEn">${SEC_NAME}: ${enOn ? 'On' : 'Off'}</button></div><div class="muted" style="margin-top:6px">Tap "Read this part" to hear a part and answer its question, or "Read from here" to keep going. Tap any sentence to hear just that one.</div></div>` +
    DATA.map((d, si) => `<div class="card rsec" id="rs_${si}"><h3 class="rtitle" id="rt_${si}">${si + 1}. ${esc(d.t[PI])}</h3>
 <div class="row rbtns"><button class="btn sm" onclick="readSec(${si},'one')">▶ Read this part</button><button class="btn sm gray" onclick="readSec(${si},'all')">⏩ Read from here</button><button class="btn sm" style="background:var(--p)" onclick="secQ(${si})">❓ Question</button></div>` +
      d.s.map((s, k) => `<div class="rline" id="rl_${si}_${k}"><button class="spk" onclick="readLine(${si},${k})">▶</button><div><div class="zhline" onclick="readLine(${si},${k})">${hlZH(s[PI])}</div><div class="enl" onclick="saySec(DATA[${si}].s[${k}][SI])">${esc(s[SI] || '')}</div></div></div>`).join('') + `<div class="rq" id="rq_${si}"></div></div>`).join('');
  $('#rAll').onclick = () => readSec(0, 'all'); $('#rStop').onclick = () => { readTok++; stopSpeak(); clrMark(); };
  $('#rEn').onclick = () => { setEn(!enOn); $('#rEn').textContent = SEC_NAME + ': ' + (enOn ? 'On' : 'Off'); };
}
function clrMark() { $$('.rline.cur,.rtitle.cur').forEach(x => x.classList.remove('cur')); }
function markEl(e) { clrMark(); if (e) { e.classList.add('cur'); e.scrollIntoView({ block: 'center', behavior: 'smooth' }); } }
function mark(si, k) { markEl($(`#rl_${si}_${k}`)); }
var rdSay = (t, cb) => sayZH(t, .95, cb);
function readLine(si, k) { readTok++; mark(si, k); rdSay(DATA[si].s[k][PI]); }
function readSec(si, mode) {
  const my = ++readTok; $$('.rq').forEach(x => { if (mode === 'all') x.style.display = 'none'; });
  const sec = si => { if (my !== readTok) return; if (si >= DATA.length) { clrMark(); recAdd('read', 1); return; } markEl($('#rt_' + si)); rdSay(DATA[si].t[PI], () => setTimeout(() => line(si, 0), 500)); };
  const line = (si, k) => { if (my !== readTok) return; const d = DATA[si]; if (k >= d.s.length) { if (mode === 'one') { clrMark(); secQ(si); } else setTimeout(() => sec(si + 1), 400); return; } mark(si, k); rdSay(d.s[k][PI], () => setTimeout(() => line(si, k + 1), 350)); };
  sec(si);
}
function secQ(si) {
  readTok++; const el = $('#rq_' + si); el.style.display = 'block';
  qCard(el, si, nx => { nx.innerHTML = si < DATA.length - 1 ? `<button class="btn" onclick="readSec(${si + 1},'one')">▶ Read next part</button>` : ''; });
  setTimeout(() => el.scrollIntoView({ block: 'center', behavior: 'smooth' }), 50);
}

// ================= 字卡：有中文字卡（ZH_CARDS）用中文字卡，另有 VOCAB 字卡 =================
var vMode = 'zh';
function vIcon(v) { return v.img && IMGS[v.img] ? `<img src="${IMGS[v.img]}" alt="">` : `<span>${v.em || '🔤'}</span>`; }
function renderVocab() {
  if (EN) return renderVocabEnMain();
  const both = ZH_CARDS && ZH_CARDS.length && VOCAB.length; if (!(ZH_CARDS && ZH_CARDS.length)) vMode = 'en';
  const sw = both ? `<button class="btn sm ${vMode === 'zh' ? '' : 'gray'}" onclick="vMode='zh';renderVocab()">Chinese cards</button><button class="btn sm ${vMode === 'en' ? '' : 'gray'}" onclick="vMode='en';renderVocab()">English words</button>` : '';
  vMode === 'zh' ? renderCards(sw) : renderVocabEn(sw);
}
function renderCards(sw) {
  const el = $('#t_vocab'), groups = ZH_CARD_GROUPS && ZH_CARD_GROUPS.length ? ZH_CARD_GROUPS : [''];
  el.innerHTML = `<div class="card row">${sw}<button class="btn" id="vAll">▶ Read all</button><button class="btn gray" id="vStop">⏹ Stop</button><span class="muted">${ZH_CARDS.length} cards. Tap a card to learn more.</span></div>` +
    groups.map((g, gi) => `${g ? `<h3 class="cgh">${esc(g)}</h3>` : ''}<div class="vgrid">` + ZH_CARDS.map((v, i) => (v.g || 0) !== gi ? '' : `<div class="vc" id="vc${i}" data-i="${i}"><div class="vi">${vIcon(v)}</div><div class="vw zhw">${esc(v.w)}</div></div>`).join('') + `</div>`).join('');
  $$('.vc').forEach(c => c.onclick = () => cardDetail(+c.dataset.i));
  $('#vAll').onclick = () => { const my = ++readTok; const st = i => { if (my !== readTok || i >= ZH_CARDS.length) { $$('.vc').forEach(x => x.classList.remove('cur')); if (my === readTok) $('#vdet').style.display = 'none'; return; } $$('.vc').forEach(x => x.classList.remove('cur')); const c = $('#vc' + i); c.classList.add('cur'); c.scrollIntoView({ block: 'center', behavior: 'smooth' }); cardDetail(i, true); sayZH(ZH_CARDS[i].w, .85, () => setTimeout(() => my === readTok && sayZH(ZH_CARDS[i].d, .95, () => setTimeout(() => st(i + 1), 700)), 300)); }; st(0); };
  $('#vStop').onclick = () => { readTok++; stopSpeak(); $$('.vc').forEach(x => x.classList.remove('cur')); $('#vdet').style.display = 'none'; };
}
function cardDetail(i, silent) {
  const v = ZH_CARDS[i]; const el = $('#vdet'); if (!silent) readTok++; el.onclick = e => { if (e.target === el) { readTok++; stopSpeak(); el.style.display = 'none'; } };
  const all = () => sayZH(v.w, .85, () => setTimeout(() => sayZH(v.d, .95, () => setTimeout(() => v.ex && sayZH(v.ex, .95), 300)), 300)); if (!silent) all();
  el.innerHTML = `<div class="card"><button class="btn gray sm" style="position:absolute;right:12px;top:12px" onclick="readTok++;stopSpeak();$('#vdet').style.display='none'">✕</button>
 <div class="vi">${vIcon(v)}</div><div class="row" style="justify-content:center"><span style="font-size:40px;font-weight:900;color:var(--g)">${esc(v.w)}</span>${spkBtn(v.w, 'zh')}</div>
 <div class="row" style="justify-content:center;margin:6px 0"><span style="font-size:20px">${esc(v.d)}</span>${spkBtn(v.d, 'zh')}</div>
 ${v.ex ? `<div class="fb ok"><div class="row"><b>📖 From the lesson</b>${spkBtn(v.ex, 'zh')}</div><div style="font-size:21px;font-weight:700;line-height:1.6">${hlZH(v.ex)}</div></div>` : ''}
 <div class="row" style="justify-content:space-between;margin-top:10px"><button class="btn gray sm" onclick="cardDetail(${(i + ZH_CARDS.length - 1) % ZH_CARDS.length})">⬅ Back</button><button class="btn sm" id="cdAll">🔊 Read all</button><button class="btn gray sm" onclick="cardDetail(${(i + 1) % ZH_CARDS.length})">Next ➡</button></div></div>`;
  el.style.display = 'flex'; $('#cdAll').onclick = () => { readTok++; all(); };
}
function renderVocabEn(sw) {
  const el = $('#t_vocab');
  el.innerHTML = `<div class="card row">${sw}<button class="btn" id="vAll">▶ Read all</button><button class="btn gray" id="vStop">⏹ Stop</button><span class="muted">${VOCAB.length} word cards. Tap a card to see an example.</span></div>
 <div class="vgrid">${VOCAB.map((v, i) => `<div class="vc" id="vc${i}" data-i="${i}"><div class="vi">${vIcon(v)}</div><div class="vw zhw">${esc(v.zh || v.w)}</div><div class="vz">${esc(v.w || '')} <span class="muted">${esc(v.pos || '')}</span></div></div>`).join('')}</div>`;
  $$('.vc').forEach(c => c.onclick = () => vDetail(+c.dataset.i));
  $('#vAll').onclick = () => { const my = ++readTok; const st = i => { if (my !== readTok || i >= VOCAB.length) { $$('.vc').forEach(x => x.classList.remove('cur')); if (my === readTok) $('#vdet').style.display = 'none'; return; } $$('.vc').forEach(x => x.classList.remove('cur')); const c = $('#vc' + i); c.classList.add('cur'); c.scrollIntoView({ block: 'center', behavior: 'smooth' }); vDetail(i, true); sayZH(String(VOCAB[i].zh || '').split('；')[0], .9, () => setTimeout(() => VOCAB[i].w ? sayEN(VOCAB[i].w, .8, () => setTimeout(() => st(i + 1), 400)) : st(i + 1), 250)); }; st(0); };
  $('#vStop').onclick = () => { readTok++; stopSpeak(); $('#vdet').style.display = 'none'; };
}
function vDetail(i, silent) {
  const v = VOCAB[i]; const el = $('#vdet'); const dz = DEF_ZH[v.w] || v.defZh || '';
  if (!silent) { readTok++; sayZH(String(v.zh || '').split('；')[0], .9, () => v.w && sayEN(v.w, .85)); }
  el.innerHTML = `<div class="card"><button class="btn gray sm" style="position:absolute;right:12px;top:12px" onclick="readTok++;stopSpeak();$('#vdet').style.display='none'">✕</button>
 <div class="vi">${vIcon(v)}</div><div class="row" style="justify-content:center"><span style="font-size:40px;font-weight:900;color:var(--g)">${esc(v.zh)}</span>${spkBtn(String(v.zh || '').split('；')[0], 'zh')}</div>
 ${v.w ? `<div class="row" style="justify-content:center"><span style="font-size:26px;font-weight:800">${esc(v.w)}</span><span class="muted">${esc(v.pos || '')}</span>${spkBtn(v.w, 'en')}</div>` : ''}
 ${dz ? `<div class="row" style="justify-content:center;margin:6px 0"><span style="font-size:19px">${esc(dz)}</span>${spkBtn(dz, 'zh')}</div>` : ''}
 ${v.def ? `<div class="muted" style="text-align:center">${esc(v.def)}</div>` : ''}
 ${v.exZh || v.ex ? `<div class="fb ok"><div class="row"><b>📖 Example</b></div>${v.exZh ? `<div class="row"><span style="font-size:20px;font-weight:700">${hlZH(v.exZh)}</span>${spkBtn(v.exZh, 'zh')}</div>` : ''}${v.ex ? `<div class="row"><span class="muted">${esc(v.ex)}</span>${spkBtn(v.ex, 'en')}</div>` : ''}</div>` : ''}
 <div class="row" style="justify-content:space-between;margin-top:10px"><button class="btn gray sm" onclick="vDetail(${(i + VOCAB.length - 1) % VOCAB.length})">⬅ Back</button><button class="btn gray sm" onclick="vDetail(${(i + 1) % VOCAB.length})">Next ➡</button></div></div>`;
  el.style.display = 'flex'; el.onclick = e => { if (e.target === el) { readTok++; stopSpeak(); el.style.display = 'none'; } };
}

// 英文版字卡：英文單字為主，中文（繁體）為輔
function renderVocabEnMain() {
  const el = $('#t_vocab');
  el.innerHTML = `<div class="card row"><button class="btn" id="vAll">▶ Read all</button><button class="btn gray" id="vStop">⏹ Stop</button><span class="muted">${VOCAB.length} word cards. Tap a card to see an example.</span></div>
 <div class="vgrid">${VOCAB.map((v, i) => `<div class="vc" id="vc${i}" data-i="${i}"><div class="vi">${vIcon(v)}</div><div class="vw">${esc(v.w || '')}</div><div class="vz">${esc(String(v.zh || '').split('；')[0])}</div></div>`).join('')}</div>`;
  $$('.vc').forEach(c => c.onclick = () => vDetailEn(+c.dataset.i));
  $('#vAll').onclick = () => { const my = ++readTok; const st = i => { if (my !== readTok || i >= VOCAB.length) { $$('.vc').forEach(x => x.classList.remove('cur')); if (my === readTok) $('#vdet').style.display = 'none'; return; } $$('.vc').forEach(x => x.classList.remove('cur')); const c = $('#vc' + i); c.classList.add('cur'); c.scrollIntoView({ block: 'center', behavior: 'smooth' }); vDetailEn(i, true); sayEN(VOCAB[i].w, .8, () => setTimeout(() => my === readTok && (VOCAB[i].def ? sayEN(VOCAB[i].def, .9, () => setTimeout(() => st(i + 1), 700)) : st(i + 1)), 300)); }; st(0); };
  $('#vStop').onclick = () => { readTok++; stopSpeak(); $$('.vc').forEach(x => x.classList.remove('cur')); $('#vdet').style.display = 'none'; };
}
function vDetailEn(i, silent) {
  const v = VOCAB[i]; const el = $('#vdet'); const zh = String(v.zh || '').split('；')[0];
  if (!silent) { readTok++; sayEN(v.w, .8, () => setTimeout(() => v.def && sayEN(v.def, .9, () => setTimeout(() => v.ex && sayEN(v.ex, .9), 300)), 300)); }
  el.innerHTML = `<div class="card"><button class="btn gray sm" style="position:absolute;right:12px;top:12px" onclick="readTok++;stopSpeak();$('#vdet').style.display='none'">✕</button>
 <div class="vi">${vIcon(v)}</div><div class="row" style="justify-content:center"><span style="font-size:40px;font-weight:900;color:var(--g)">${esc(v.w)}</span><span class="muted">${esc(v.pos || '')}</span>${spkBtn(v.w, 'en')}</div>
 ${v.def ? `<div class="row" style="justify-content:center;margin:6px 0"><span style="font-size:20px">${esc(v.def)}</span>${spkBtn(v.def, 'en')}</div>` : ''}
 ${zh ? `<div class="row" style="justify-content:center"><span style="font-size:24px;font-weight:800">${esc(zh)}</span>${spkBtn(zh, 'tw')}</div>` : ''}
 ${v.ex ? `<div class="fb ok"><div class="row"><b>📖 Example</b>${spkBtn(v.ex, 'en')}</div><div style="font-size:21px;font-weight:700;line-height:1.6">${hlZH(v.ex)}</div>${v.exZh ? `<div class="muted">${esc(v.exZh)}</div>` : ''}</div>` : ''}
 <div class="row" style="justify-content:space-between;margin-top:10px"><button class="btn gray sm" onclick="vDetailEn(${(i + VOCAB.length - 1) % VOCAB.length})">⬅ Back</button><button class="btn gray sm" onclick="vDetailEn(${(i + 1) % VOCAB.length})">Next ➡</button></div></div>`;
  el.style.display = 'flex'; el.onclick = e => { if (e.target === el) { readTok++; stopSpeak(); el.style.display = 'none'; } };
}

// ================= 闖關測驗（QZ_ZH，沿用範本：隨機 10 關） =================
var QZ_EN = [];
function QZ() { return EN && QZ_EN.length ? QZ_EN : QZ_ZH; }
function stickerHTML(j, got) { const k = GROW && GROW[j]; return got ? (k && IMGS[k] ? `<img src="${IMGS[k]}">` : `<span style="font-size:28px">${STICKERS[j % STICKERS.length]}</span>`) : (k && IMGS[k] ? `<img src="${IMGS[k]}" style="opacity:.25;filter:grayscale(1)">` : ''); }
function quizN() { return Math.min(10, QZ().length); }
function quizHome() {
  const el = $('#t_quiz'); qz = null; stopSpeak(); const N = quizN();
  if (!N) { el.innerHTML = '<div class="card big">No challenge questions yet</div>'; return; }
  el.innerHTML = `<div class="card"><div class="big">${esc(QUIZ_NAME[0])}</div>
 <p style="font-size:18px;text-align:center">${N} random questions from ${QZ().length}! ${esc(QUIZ_INTRO[0])}<br><span class="muted">Get ${Dino.PASS} right to pass. Watch the video and pass to win 1 fossil 🦴</span></p>
 <div class="album">${[...Array(N).keys()].map(j => `<div>${stickerHTML(j, false)}</div>`).join('')}</div>
 <div style="text-align:center"><button class="btn o" style="font-size:22px;padding:12px 30px" onclick="quizStart()">Start</button></div></div>`;
}
function quizStart() { ac(); const N = quizN(); qz = { N, list: shuffle(QZ()).slice(0, N).map(q => { const ord = shuffle([...q.o.keys()]); return { ...q, o: ord.map(i => q.o[i]), a: ord.indexOf(q.a) }; }), i: 0, score: 0, wrong: [] }; quizQ(); }
function quizQ() {
  const el = $('#t_quiz'), q = qz.list[qz.i], N = qz.N;
  el.innerHTML = `<div class="card"><div class="row" style="justify-content:space-between"><b>Question ${qz.i + 1} / ${N}</b><span>⭐ ${qz.score}</span><button class="btn gray sm" onclick="quizHome()">⬅ Back to start</button></div>
 <div class="prog"><i style="width:${qz.i / N * 100}%"></i></div>
 <div class="album" id="alb">${[...Array(N).keys()].map(j => `<div class="${j < qz.score ? 'got' : ''}">${j < qz.score ? stickerHTML(j, true) : ''}</div>`).join('')}</div>
 ${q.img && IMGS[q.img] ? `<img class="qimg" src="${IMGS[q.img]}">` : ''}
 <div class="row"><span class="qtxt">${esc(q.q)}</span><button class="spk" onclick="sayL(qz.list[qz.i].q)">🔊</button></div>
 <div class="opts">${q.o.map((o, k) => `<div class="orow"><button class="opt" data-k="${k}"><span class="lt">${'ABCD'[k]}</span><span>${esc(o)}</span></button></div>`).join('')}</div><div id="qfb"></div></div>`;
  $$('#t_quiz .opt').forEach(b => b.onclick = () => quizAns(+b.dataset.k)); sayL(q.q);
}
function quizAns(k) {
  const q = qz.list[qz.i]; $$('#t_quiz .opt').forEach((b, j) => { b.disabled = true; if (j === q.a) b.classList.add('ok'); else if (j === k) b.classList.add('no'); });
  const ok = k === q.a; if (ok) { qz.score++; SFX.ok(); } else { SFX.no(); qz.wrong.push(q); }
  const msg = (ok ? 'Correct! ' : 'Not quite: ') + (q.e || '');
  $('#qfb').innerHTML = `<div class="fb ${ok ? 'ok' : 'no'}"><div class="row"><b style="font-size:20px">${ok ? '✅' : '❌'}</b><span>${esc(msg)}</span><button class="spk" data-say="${esc(msg)}" data-lang="zh">🔊</button></div>
 <div style="text-align:right;margin-top:8px"><button class="btn" id="qNext">${qz.i < qz.N - 1 ? 'Next ➜' : 'See results'}</button></div></div>`;
  if (ok) { const d = $$('#alb div')[qz.score - 1]; d.className = 'got'; d.innerHTML = stickerHTML(qz.score - 1, true); }
  sayL(msg); $('#qNext').onclick = () => { qz.i++; qz.i < qz.N ? quizQ() : quizEnd(); };
}
function quizEnd() {
  const s = qz.score, N = qz.N, pass = s >= Dino.PASS; if (s >= 8) SFX.win();
  const st = s >= 8 ? '⭐⭐⭐' : s >= 5 ? '⭐⭐' : '⭐'; const cm = s >= 8 ? 'Awesome! ' : s >= 5 ? 'Good job! ' : 'Keep trying! ';
  const tps = [...new Set(qz.wrong.map(q => q.tp).filter(Boolean))];
  $('#t_quiz').innerHTML = `<div class="card"><div class="stars">${st}</div><div class="big">${cm}</div><p style="text-align:center;font-size:20px">${s} / ${N} correct　${pass ? '🎉 Passed!' : `(Get ${Dino.PASS} right to pass)`}</p>
 <div class="album">${[...Array(N).keys()].map(j => `<div class="${j < s ? 'got' : ''}">${j < s ? stickerHTML(j, true) : ''}</div>`).join('')}</div>
 ${qz.wrong.length ? `<h3>Review</h3>` + qz.wrong.map(q => `<div class="fb no"><b>${esc(q.q)}</b><br>✔ ${esc(q.o[q.a])}<br><span class="muted">${esc(q.e || '')}</span></div>`).join('') : ''}
 ${tps.length ? `<p><b>Topics to review: </b>${tps.map(esc).join(', ')}</p>` : ''}
 <div style="text-align:center"><button class="btn o" onclick="quizStart()">Try again</button> <button class="btn gray" onclick="quizHome()">⬅ Back to start</button></div></div>`;
  sayL(cm + `You got ${s} right.`);
  recAdd('quiz', s, N, { wrong: qz.wrong.map(q => q.tp).filter(Boolean) });
}

// ================= 學習紀錄 =================
function renderRec() {
  const r = recGet(); const l = Dino.lesson(LESSON_ID);
  const box = (t, k, max) => { const x = r[k]; return `<div class="card"><b>${t}</b><br>${x ? `Times: ${x.n}<br>Best: ${x.best}${max ? ' / ' + max : ''}<br>Last: ${x.last}${max ? ' / ' + max : ''}` : `<span class="muted">No record yet</span>`}</div>`; };
  let h = `<div class="card"><div class="big">📊 My Progress</div><p style="text-align:center;font-size:18px">${l.video ? '✅' : '⬜'} Video watched　${(l.quizBest || 0) >= Dino.PASS ? '✅' : '⬜'} Challenge passed (${Dino.PASS})　${l.fossil ? '🦴 Fossil won' : 'No fossil yet'}</p></div><div class="rec">` +
    box('🎬 Videos watched', 'video') + box('🏆 Challenge', 'quiz', quizN()) + box(esc(GAME_TAB[0]), 'game') + box('📖 Read all', 'read') + box('❓ Video questions', 'segq') + '</div>';
  const w = r.wrong ? Object.entries(r.wrong).sort((a, b) => b[1] - a[1]).slice(0, 6) : [];
  h += `<div class="card"><b>Often missed</b><br>${w.length ? w.map(([t, n]) => `${esc(t)} (${n})`).join(', ') : `<span class="muted">None</span>`}</div>
 <div style="text-align:center"><button class="btn gray sm" onclick="if(confirm('Clear the record for this lesson?')){ScienceStorage.removeItem(RKEY);renderRec();}">Clear record</button></div>`;
  $('#t_rec').innerHTML = h;
}

// ================= 翻翻配對（G_PAIRS；沒有就用字卡自動產生） =================
// 每一對：[圖片名稱或文字, 中文名稱, 英文名稱, 中文小提示, 英文小提示]
function gPairs() {
  if (G_PAIRS && G_PAIRS.length >= 6) return G_PAIRS;
  const out = [];
  (ZH_CARDS || []).forEach(c => { if (c.img && IMGS[c.img]) out.push([c.img, c.w, '', c.d || '', '']); });
  if (out.length < 6) VOCAB.forEach(v => { const z = String(v.zh || '').split('；')[0]; if (v.img && IMGS[v.img] && !out.some(o => o[1] === z)) out.push([v.img, z, v.w, DEF_ZH[v.w] || v.exZh || '', v.def || '']); });
  if (out.length >= 6) return out;
  // 沒有圖：中文 ↔ 英文配對
  return VOCAB.filter(v => v.w && v.zh).map(v => ['@' + v.w, String(v.zh).split('；')[0], v.w, DEF_ZH[v.w] || v.exZh || '', v.def || '']);
}
function gFace(P) { return String(P[0]).startsWith('@') ? `<div class="mword" style="color:#1971c2">${esc(P[0].slice(1))}</div>` : `<img src="${IMGS[P[0]]}">`; }
var G_KEY = '', GM = null;
function gBest() { try { return +ScienceStorage.getItem(G_KEY) || 0; } catch (e) { return 0; } }
function gHome() {
  if (GM && GM.run) return; const PAIRS = gPairs();
  if (PAIRS.length < 6) { $('#gbox').innerHTML = '<div class="big">Not enough match cards yet (6 needed)</div>'; return; }
  const b = gBest(), d = PAIRS[0];
  $('#gbox').innerHTML = `<div class="gstart"><div class="big">${esc(GAME_TAB[0].replace('🎮 ', ''))}</div>
   <p class="ghelp">Flip two cards to match a picture with its name! Get points for each match, and more for a streak. You have 120 seconds.</p>
   <div class="gdemo"><div class="mcard demo up"><div class="mface ${String(d[0]).startsWith('@') ? 'mword' : ''}">${gFace(d)}</div></div><b>+</b>
   <div class="mcard demo up"><div class="mface mword">${esc(d[1])}</div></div><b>=</b><div><span style="font-size:52px">✅</span><span>Match!</span></div></div>
   <p>Best score: <b>${b}</b></p><button class="btn o" style="font-size:22px;padding:12px 34px" onclick="gStart()">Play</button></div>`;
}
function gStart() {
  ac(); gStop(true);
  $('#gbox').innerHTML = `<div class="ghud"><span id="gScore"></span><span id="gCombo"></span><div class="gtime"><i id="gTime"></i></div><span id="gSec">120</span></div><div id="gField"><div id="gPrompt"></div><div id="mgrid"></div><div id="gOver"></div></div>`;
  const PAIRS = gPairs();
  GM = { run: true, t0: performance.now(), score: 0, combo: 0, maxCombo: 0, ok: 0, bad: 0, round: 0, cards: [], open: [], lock: false, timers: [], raf: 0, P: PAIRS, pb: bag(PAIRS.map((p, i) => i)) };
  gRound(); gHud(); GM.raf = requestAnimationFrame(gLoop); sayL('Go!');
}
function gLater(ms, f) { GM.timers.push(setTimeout(f, ms)); }
function gEl() { return $('#gField'); }
function gRound() {
  GM.round++; const n = 6; const ids = []; while (ids.length < n) { const i = GM.pb(); if (!ids.includes(i)) ids.push(i); }
  GM.cards = shuffle(ids.flatMap(i => [{ p: i, kind: 'img' }, { p: i, kind: 'word' }])).map(c => ({ ...c, done: false, up: false })); GM.open = []; GM.lock = false;
  $('#gPrompt').textContent = 'Round ' + GM.round + ': find 6 pairs!';
  $('#mgrid').innerHTML = GM.cards.map((c, i) => { const P = GM.P[c.p]; const word = c.kind === 'word' || (String(P[0]).startsWith('@'));
    return `<button class="mcard" data-i="${i}"><div class="mback">🦕</div><div class="mface ${word ? 'mword' : ''}">${c.kind === 'img' ? gFace(P) : esc(P[1])}</div></button>`; }).join('');
  $$('#mgrid .mcard').forEach(b => b.onclick = () => gFlip(+b.dataset.i));
  $$('#mgrid .mcard').forEach(b => b.classList.add('up')); GM.lock = true;
  gLater(1300, () => { $$('#mgrid .mcard').forEach(b => b.classList.remove('up')); GM.lock = false; });
}
function gFlip(i) {
  if (!GM || !GM.run || GM.lock) return; const c = GM.cards[i]; if (c.done || c.up) return;
  c.up = true; $$('#mgrid .mcard')[i].classList.add('up'); SFX.pop(); GM.open.push(i);
  if (GM.open.length < 2) return;
  const [a, b] = GM.open; GM.open = []; const A = GM.cards[a], B = GM.cards[b]; const P = GM.P[A.p];
  if (A.p === B.p) {
    A.done = B.done = true; GM.combo++; GM.maxCombo = Math.max(GM.maxCombo, GM.combo); GM.ok++;
    const pts = 10 + 5 * Math.min(GM.combo - 1, 6); GM.score += pts; SFX.ok();
    [a, b].forEach(k => $$('#mgrid .mcard')[k].classList.add('mdone'));
    gFloat(`+${pts} ✓ ${esc(P[1])}${P[3] ? `<br><small>${esc(P[3])}</small>` : ''}`, gEl().clientWidth / 2, gEl().clientHeight * .38, 'good'); sayL(P[1]);
    if (GM.cards.every(x => x.done)) { GM.score += 30; gFloat('🎉 +30 Round clear!', gEl().clientWidth / 2, gEl().clientHeight * .38, 'good'); SFX.win(); gLater(1300, () => GM.run && gRound()); }
  } else {
    GM.combo = 0; GM.bad++; GM.lock = true; SFX.no();
    [a, b].forEach(k => $$('#mgrid .mcard')[k].classList.add('gshake'));
    gLater(850, () => { [a, b].forEach(k => { GM.cards[k].up = false; $$('#mgrid .mcard')[k].classList.remove('up', 'gshake'); }); GM.lock = false; });
  }
  gHud();
}
function gBot(good) { if (!GM || !GM.run || GM.lock) return; const free = GM.cards.map((c, i) => i).filter(i => !GM.cards[i].done && !GM.cards[i].up); if (free.length < 2) return; let a = free[0], b; if (good) b = free.find(i => i !== a && GM.cards[i].p === GM.cards[a].p); else b = free.find(i => i !== a && GM.cards[i].p !== GM.cards[a].p) ?? free[1]; gFlip(a); gFlip(b); }
function gLoop(now) { if (!GM || !GM.run) return; const left = Math.max(0, 120 - (now - GM.t0) / 1000); $('#gTime').style.width = (left / 120 * 100) + '%'; $('#gSec').textContent = Math.ceil(left); if (left <= 0) { gEnd(); return; } GM.raf = requestAnimationFrame(gLoop); }
function gFloat(txt, x, y, cls) { const f = gEl(); f.querySelectorAll('.gfloat').forEach(o => o.remove()); const d = document.createElement('div'); d.className = 'gfloat ' + (cls || ''); d.innerHTML = txt; f.appendChild(d); const W = f.clientWidth; d.style.left = Math.min(Math.max(x, 90), W - 90) + 'px'; d.style.top = y + 'px'; gLater(1500, () => d.remove()); }
function gHud() { $('#gScore').textContent = 'Score ' + GM.score; $('#gCombo').textContent = GM.combo >= 2 ? 'Streak x' + GM.combo : ''; }
function gEnd() {
  const s = GM.score; GM.run = false; cancelAnimationFrame(GM.raf); GM.timers.forEach(clearTimeout);
  const best = gBest(); const nb = s > best; try { if (nb) ScienceStorage.setItem(G_KEY, s); } catch (e) { }
  recAdd('game', s); const acc = GM.ok + GM.bad ? Math.round(GM.ok / (GM.ok + GM.bad) * 100) : 0;
  const o = $('#gOver'); o.style.display = 'flex';
  o.innerHTML = `<div class="gend"><div class="big">Time's up!</div><div class="gbig">${s}</div><p>Matches: ${GM.ok}　Best streak: ${GM.maxCombo}　Accuracy: ${acc}%</p>
   <p>${nb ? '🎉 New record!' : 'Best score: ' + Math.max(best, s)}</p><button class="btn o" onclick="gStart()">Play again</button> <button class="btn gray" onclick="gStop(true);GM=null;gHome()">Back to start</button></div>`;
  if (nb || s >= 250) { SFX.win(); gConfetti(); }
  sayL('Time is up! You got ' + s + ' points.');
}
function gConfetti() { const f = gEl(); const cs = ['#ff6b6b', '#ffd43b', '#51cf66', '#339af0', '#cc5de8']; for (let i = 0; i < 50; i++) { const d = document.createElement('i'); d.className = 'gconf'; d.style.left = Math.random() * 100 + '%'; d.style.background = cs[i % 5]; d.style.animationDelay = Math.random() * 1.5 + 's'; f.appendChild(d); } }
function gStop() { if (!GM) return; GM.run = false; cancelAnimationFrame(GM.raf); GM.timers.forEach(clearTimeout); }

// ================= 載入課程 =================
var SEC_NAME = EN ? 'Chinese' : 'English';
function setEn(on) { enOn = on; document.body.classList.toggle('zhv', !enOn); $('#bEn').textContent = SEC_NAME + ': ' + (enOn ? 'On' : 'Off'); $$('.enl').forEach(e => e.style.display = enOn ? '' : 'none'); if (V.sent >= 0 && DATA[V.seg].s[V.sent]) setEnLine(DATA[V.seg].s[V.sent][SI]); else setTitleSub(); }
function bootErr(msg) { const b = $('#bootErr'); b.hidden = false; b.innerHTML = `<div class="big">😵 ${msg}</div><p style="text-align:center"><a href="./">Back to home</a></p>`; $('#t_video').classList.remove('on'); $('#hTitle').textContent = 'DINO Encyclopedia 520'; }
async function getJSON(u, opt) { try { const r = await fetch(u, { cache: 'no-cache' }); if (!r.ok) throw new Error(r.status); return await r.json(); } catch (e) { if (opt) return null; throw new Error(u + ' failed to load'); } }
function loadScript(src) { return new Promise(ok => { const s = document.createElement('script'); s.src = src; s.onload = () => ok(true); s.onerror = () => ok(false); document.body.appendChild(s); }); }
function pickKeys(o, k) { if (!o) return undefined; if (k in o) return o[k]; const up = Object.keys(o).find(x => x.toUpperCase() === k); if (up) return o[up]; for (const v of Object.values(o)) if (v && typeof v === 'object' && !Array.isArray(v)) { const r = pickKeys(v, k); if (r !== undefined) return r; } return undefined; }

async function boot() {
  stage = $('#stage');
  if (!LESSON_ID || !/^[\w.-]+$/.test(LESSON_ID)) return bootErr('The lesson number is missing, e.g. player.html?id=7-42');
  let lesson;
  // 用伺服器開時讀 .json；直接雙擊檔案（file://）時改讀建置工具產生的 .js
  const viaJS = async (src, v) => { if (window[v] === undefined) await loadScript(src); return window[v]; };
  const http = location.protocol.startsWith('http');
  let lj = null, extra = null;
  if (http) { [lj, extra] = await Promise.all([getJSON(BASE + 'lesson.json', true), getJSON(BASE + '_build/extra.json', true)]); }
  if (!lj && !extra) { const B = await viaJS(BASE + '_build/bundle.js', '__LESSON'); if (B) { lj = B.lesson; extra = B.extra; } }
  const [topics, ch, audio] = await Promise.all([http && getJSON('data/topics.json', true), http && getJSON('characters/mike/character.json', true), http && getJSON(BASE + 'audio/index.json', true)]);
  const T2 = topics || await viaJS('data/topics.js', '__TOPICS'), C2 = ch || await viaJS('characters/mike/character.js', '__CHAR');
  lesson = lj || extra; if (!lesson) return bootErr(`Lesson ${esc(LESSON_ID)} is not ready yet`);
  const X = extra || {}, get = k => { const v = pickKeys(lj, k); return v !== undefined ? v : X[k]; };
  DATA = get('DATA') || []; SEGQ = get('SEGQ') || []; QZ_ZH = get('QZ_ZH') || []; VOCAB = get('VOCAB') || [];
  if (!DATA.length) return bootErr('This lesson has no video data');
  DEF_ZH = get('DEF_ZH') || {}; KW_ZH = get('KW_ZH') || []; ZH_CARDS = get('ZH_CARDS') || null; ZH_CARD_GROUPS = get('ZH_CARD_GROUPS') || null;
  G_PAIRS = get('G_PAIRS') || null; GROW = get('GROW') || null; ANIM = get('ANIM') || null;
  GAME_TAB = get('GAME_TAB') || GAME_TAB; QUIZ_NAME = get('QUIZ_NAME') || QUIZ_NAME; QUIZ_INTRO = get('QUIZ_INTRO') || QUIZ_INTRO;
  AR = X.AR || get('AR') || {}; const files = Object.assign({}, X.IMG_FILES || {}, get('IMG_FILES') || {});
  for (const k in files) IMGS[k] = /^(data:|https?:|\/)/.test(files[k]) ? files[k] : BASE + files[k];
  if (EN) { // 英文版：英文為主
    QZ_EN = get('QZ_EN') || []; KW_ZH = get('KW_EN') || [];
    if (G_PAIRS) G_PAIRS = G_PAIRS.map(p => [p[0], p[2] || p[1], p[1], p[4] || p[3], p[3]]);
    ZH_CARDS = null; GAME_TAB = [GAME_TAB[1] || GAME_TAB[0], GAME_TAB[0]]; QUIZ_NAME = [QUIZ_NAME[1] || QUIZ_NAME[0], QUIZ_NAME[0]]; QUIZ_INTRO = [QUIZ_INTRO[1] || QUIZ_INTRO[0], QUIZ_INTRO[0]];
  }
  if (!KW_ZH.length) KW_ZH = (ZH_CARDS || []).map(c => c.w).concat(VOCAB.map(v => String(v.zh || '').split('；')[0])).filter(w => w && w.length >= 2);
  TOPIC = T2 && T2.topics.find(t => t.id === LESSON_ID) || null;
  GRADE = (TOPIC && TOPIC.grade) || ({ '低': 'low', '中': 'mid', '高': 'high', '國': 'jh', '初': 'jh' }[String(get('grade') || '').trim()[0]]) || 'mid';
  CHAR = C2;
  if (CHAR && CHAR.frames) for (const k in CHAR.frames) { const f = CHAR.frames[k]; if (!IMGS[k]) IMGS[k] = 'characters/mike/' + f.src; if (!AR[k]) AR[k] = f.box ? [f.box[2], f.box[3]] : (f.like && AR[f.like]) || AR[k]; preload(k); }
  AUDIO_INDEX = audio || (!http && await viaJS(BASE + 'audio/index.js', '__AUDIO')) || null;
  APP_TITLE_ZH = get('title') || get('APP_TITLE_ZH') || (TOPIC && TOPIC.title) || LESSON_ID; HOME_SUB_ZH = get('HOME_SUB_ZH') || 'Watch, play, and explore!';
  if (EN) { APP_TITLE_ZH = get('APP_TITLE_EN') || (get('meta') || {}).title_en || APP_TITLE_ZH; HOME_SUB_ZH = get('HOME_SUB_EN') || HOME_SUB_ZH; }
  RKEY = 'rec_' + LESSON_ID + '_zht'; G_KEY = 'gbest_' + LESSON_ID;
  document.title = APP_TITLE_ZH + ' | DINO Encyclopedia 520'; $('#hTitle').textContent = APP_TITLE_ZH; $('#hSub').textContent = HOME_SUB_ZH;
  if (TOPIC && TOPIC.family) $('#family').hidden = false;
  try { const idx = (http && await getJSON('lessons/index.json', true)) || await viaJS('lessons/index.js', '__LESSON_INDEX'); const me = idx && idx.lessons.find(l => l.id === LESSON_ID); if (me && me.html && !EN) { $('#hbFull').hidden = false; $('#hbFull').href = BASE + 'index.html'; } } catch (e) { }
  // 課程自己的場景動畫
  HAS_SCENES = await loadScript(BASE + '_build/scenes.js') && typeof SCENES !== 'undefined' && Array.isArray(SCENES) && SCENES.length >= DATA.length;
  if (!HAS_SCENES && typeof SCENES !== 'undefined') console.warn('SCENES and DATA differ; using the generic animation');
  // UI
  $('#tabs').innerHTML = TABS.map(([k, n]) => `<button data-t="${k}">${k === 'game' ? esc(GAME_TAB[0]) : n}</button>`).join('');
  $$('nav button[data-t]').forEach(b => b.onclick = () => go(b.dataset.t));
  $('#speed').innerHTML = SPEEDS.map((s, i) => `<button data-i="${i}" class="${i == 1 ? 'on' : ''}">${s[0]}</button>`).join('');
  $$('#speed button').forEach(b => b.onclick = () => { V.rate = SPEEDS[b.dataset.i][1]; $$('#speed button').forEach(x => x.classList.toggle('on', x === b)); });
  const subLbl = () => { $('#bSub').textContent = subOn ? 'Subtitles: On' : 'Subtitles: Off'; }; subLbl();
  $('#bSub').onclick = () => { subOn = !subOn; $('#sub').classList.toggle('hide', !subOn); subLbl(); };
  $('#bEn').onclick = () => setEn(!enOn); $('#bEn').textContent = SEC_NAME + ': Off';
  $('#segbar').innerHTML = DATA.map((d, i) => `<div title="${esc(d.t[PI])}" data-i="${i}"></div>`).join('');
  $$('#segbar div').forEach(d => d.onclick = () => { loadSeg(+d.dataset.i); vPlay(); });
  $('#bPlay').onclick = () => V.playing ? vPause() : vPlay();
  $('#bPrev').onclick = () => { const p = V.playing; loadSeg(V.seg - 1); V.playing = false; if (p) vPlay(); };
  $('#bNext').onclick = () => { const p = V.playing; loadSeg(V.seg + 1); V.playing = false; if (p) vPlay(); };
  $('#bRe').onclick = () => { vPause(); V.qc = 0; V.qt = 0; loadSeg(0); vPlay(); };
  modeLbl(); $('#bMode').onclick = () => { V.mode = V.mode === 'all' ? 'seg' : 'all'; V.qc = 0; V.qt = 0; modeLbl(); sayL(V.mode === 'all' ? 'Play all' : 'Part by part, with a question after each part'); };
  $('#bFull').onclick = toggleFS;
  $('#fsPlay').onclick = () => V.playing ? vPause() : vPlay(); $('#fsPrev').onclick = () => $('#bPrev').click(); $('#fsNext').onclick = () => $('#bNext').click();
  addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('pfs')) pseudoFS(false); });
  addEventListener('orientationchange', () => setTimeout(() => { if (document.body.classList.contains('pfs')) pseudoFS(true); else fitStage(); }, 300));
  document.addEventListener('fullscreenchange', () => setTimeout(fitStage, 60)); document.addEventListener('webkitfullscreenchange', () => setTimeout(fitStage, 60));
  addEventListener('resize', fitStage);
  document.addEventListener('click', e => { if (!e.target.closest('#pop')) $('#pop').style.display = 'none'; });
  updInfo(); loadSeg(0); go('video'); setTimeout(fitStage, 50);
}
boot().catch(e => { console.error(e); bootErr('Loading failed: ' + esc(e.message)); });
