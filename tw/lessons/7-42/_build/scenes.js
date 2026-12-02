// 由 build_site.py 從 index.html 抽出，請勿手改；要改動畫請改原課程的 index.html

// ---------- scenes: each returns an array of step functions (one per sentence) ----------
// ---------- plant-lesson extras ----------
document.head.insertAdjacentHTML('beforeend', `<style>
.beam{position:absolute;left:-200px;top:-260px;width:900px;height:900px;background:radial-gradient(circle at 20% 20%,rgba(255,240,150,.95),rgba(255,220,90,.45) 35%,rgba(255,220,90,0) 70%);pointer-events:none;transition:opacity .8s;animation:bmP 2s ease-in-out infinite alternate;z-index:12}
.ray{position:absolute;height:14px;border-radius:7px;background:linear-gradient(90deg,rgba(255,230,120,0),rgba(255,214,60,.95));transform-origin:0 50%;z-index:13;animation:rayP 1.4s ease-in-out infinite alternate;pointer-events:none}
@keyframes bmP{to{opacity:.65}} @keyframes rayP{to{opacity:.35}}
.scent{position:absolute;font-size:46px;z-index:14;animation:scU 2.6s linear infinite;pointer-events:none}
@keyframes scU{from{transform:translateY(0) scale(.6);opacity:0}20%{opacity:1}to{transform:translateY(-220px) scale(1.2);opacity:0}}
.ph{border:8px solid #fff;border-radius:16px;box-shadow:0 8px 22px rgba(0,0,0,.3)}
.mark{position:absolute;height:0;border-top:7px dashed #e03131;z-index:16;transition:opacity .5s}
.bar{position:absolute;width:16px;border-radius:8px;z-index:16;transition:height 1.6s ease, opacity .5s}
.grow{animation:grw 1.4s ease-out both} @keyframes grw{from{transform:scale(.2);opacity:0}to{transform:scale(1);opacity:1}}
</style>`);
function spH(k, x, y, h, o) { return sp(k, x, y, h / ar(k), o); }
function sway(e, deg = 3, s = 2) { e.style.transformOrigin = '50% 100%'; wiggle(e, deg, s); }
function sun(n = 7, x = 80, y = 60, len = 900, a0 = 15, a1 = 60) {
  const out = [el('div', 'beam')];
  for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / (n - 1); out.push(el('div', 'ray', { left: x + 'px', top: y + 'px', width: len + 'px', rotate: a + 'deg', animationDelay: (i * .2) + 's' })); }
  out.forEach(e => { e.style.opacity = 0; later(50, () => e.style.opacity = ''); }); return out;
}
function scents(x, y, n = 4, ch = '〰️') { const out = []; for (let i = 0; i < n; i++) out.push(el('div', 'scent', { left: (x - 60 + i * 40) + 'px', top: y + 'px', animationDelay: (i * .6) + 's' })); out.forEach((e, i) => e.textContent = ['🌸', '✨', '〰️', '✨'][i % 4] === '〰️' ? ch : ['🌸', '✨', '〰️', '✨'][i % 4]); return out; }
function clearAll() { stage.querySelectorAll('.sp,.tx:not(.ttl),.lens,.ring,.beam,.ray,.scent,.mark,.bar,.drop,.conf').forEach(e => { e.classList.add('hid'); e.style.opacity = 0; later(700, () => e.remove()); }); if (SVGL) { SVGL.remove(); SVGL = null; } }
function row(keys, y, w, x0 = 230, x1 = 1370, o = {}) { const n = keys.length; return keys.map((k, i) => sp(k, n === 1 ? 800 : x0 + (x1 - x0) * i / (n - 1), y, Array.isArray(w) ? w[i] : w, o)); }
function labels(arr, y, texts, color = C.b, size = 36) { return arr.map((s, i) => tx(texts[i], s._x, y, size, Array.isArray(color) ? color[i] : color)); }

// ---------- scenes: one step per sentence ----------

// ---------- 7-42 化石形成記 scenes: each returns an array of step functions (one per sentence) ----------
document.head.insertAdjacentHTML('beforeend', `<style>
.lay{position:absolute;left:0;width:1600px;height:0;z-index:3;transition:height 1.6s ease,filter 1.2s,background 1.2s;border-top:4px solid rgba(80,55,30,.35)}
.lay.rockish{background-image:repeating-linear-gradient(135deg,rgba(0,0,0,.08) 0 10px,rgba(0,0,0,0) 10px 26px)!important;filter:saturate(.6) brightness(.85)}
.mudp{position:absolute;border-radius:50%;z-index:6;animation:flowR 3.2s linear infinite;pointer-events:none}
@keyframes flowR{from{transform:translateX(-260px);opacity:0}15%{opacity:1}85%{opacity:1}to{transform:translateX(760px);opacity:0}}
.wind{position:absolute;height:8px;border-radius:4px;background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.95));z-index:24;animation:windR 1.6s linear infinite;pointer-events:none}
@keyframes windR{from{transform:translateX(-400px);opacity:0}30%{opacity:1}to{transform:translateX(900px);opacity:0}}
.panel{position:absolute;background:#fff;border-radius:28px;box-shadow:0 10px 30px rgba(0,0,0,.25);transition:opacity .6s,transform .6s}
.panel.hid{opacity:0;transform:scale(.6)}
.cover{position:absolute;z-index:7;transition:opacity 3.2s ease,height 2s ease;border-radius:40px 40px 0 0}
.band{position:absolute;z-index:8;border-radius:30px;transition:opacity .6s;mix-blend-mode:multiply}
.spin{animation:spn 2.4s ease-in-out infinite}@keyframes spn{0%{rotate:0deg}40%{rotate:180deg}100%{rotate:180deg}}
.num{position:absolute;width:76px;height:76px;border-radius:50%;background:#ff9f1c;color:#fff;font:900 46px/76px sans-serif;text-align:center;z-index:22;transform:translate(-50%,-50%);box-shadow:0 4px 0 rgba(0,0,0,.15);transition:opacity .5s,transform .5s}
.num.hid{opacity:0;transform:translate(-50%,-50%) scale(.3)}
.blk{position:absolute;left:0;top:360px;width:1600px;height:640px;background:center top/100% 100% no-repeat;z-index:3;transition:opacity 2.5s ease}
.blk.blkT{transition:clip-path 1.6s ease,opacity 2.5s ease}
.fade3{transition:opacity 3s ease,filter 3s ease!important}
</style>`);
// Mike, the lesson's dinosaur narrator (pose keys: mike_front / mike_happy / mike_think / mike_tq / mike_side / mike_back)
function mike(x = 1400, y = 640, h = 400, k = 'mike_front', o = {}) { const m = spH(k, x, y, h, { z: 12 }); m._mh = h; if (o.flip) m.style.scale = '-1 1'; return m; }
function mk(m, k, d = 0) { later(d, () => { const h = m._mh, w = h / ar(k); m.style.width = w + 'px'; m.style.left = (m._x - w / 2) + 'px'; m.style.top = (m._y - h / 2) + 'px'; setK(m, k); m.classList.remove('hid'); }); return m; }
function mikeTo(m, x, y) { m._x = x; m._y = y; mk(m, m._k); }
function block(k) { const e = el('div', 'blk', { backgroundImage: `url(${IMGS[k]})` }); return e; }
function layer(top, h, color, now) { const e = el('div', 'lay', { bottom: (1000 - top - h) + 'px', background: color }); if (now) e.style.height = h + 'px'; else later(60, () => e.style.height = h + 'px'); return e; }
function panel(x, y, w, h, o = {}) { return el('div', 'panel' + (o.show ? '' : ' hid'), { left: (x - w / 2) + 'px', top: (y - h / 2) + 'px', width: w + 'px', height: h + 'px', zIndex: o.z || 6 }); }
function num(n, x, y) { const e = el('div', 'num hid', { left: x + 'px', top: y + 'px' }); e.textContent = n; return e; }
function mudFlow(n = 26, y = 790) { const cs = ['#8a5f37', '#a47645', '#c9a06a', '#6f4b2a']; const out = []; for (let i = 0; i < n; i++) out.push(el('div', 'mudp', { left: (40 + Math.random() * 300) + 'px', top: (y - 40 + Math.random() * 80) + 'px', width: (10 + Math.random() * 18) + 'px', height: (10 + Math.random() * 18) + 'px', background: pick(cs), animationDelay: (-Math.random() * 3.2) + 's' })); return out; }
function wind(n = 8) { for (let i = 0; i < n; i++) el('div', 'wind', { left: (Math.random() * 900) + 'px', top: (120 + Math.random() * 500) + 'px', width: (160 + Math.random() * 200) + 'px', animationDelay: (-Math.random() * 1.6) + 's' }); }
function gA(A) { gone(A); if (SVGL) SVGL.querySelectorAll('path,circle').forEach(p => { if (!p.dataset.keep) p.remove(); }); }
function fadeOut(e, d = 0) { e.classList.add('fade3'); later(d, () => { e.style.opacity = 0; }); }

let this_big = null;
const SCENES = [
  // 0 米克的大問題 (5)
  () => {
    setBg('bg_museum', { blur: 0 });
    const t1 = tx(L('化石形成記', 'How Fossils Form'), 800, 330, 110, C.br, { show: true });
    const m = mike(1360, 600, 440, 'mike_happy');
    const skel = sp('dino_skel', 660, 540, 760);
    let A = [];
    return [
      () => { mk(m, 'mike_happy'); bob(m, 8, 2.2); },
      () => { const t = tx(L('三、二、一，', 'Three, two, one, ') + L('出發探索！', "Let's explore!"), 590, 500, 76, C.o); show(t); t.classList.add('pulse'); confetti(40); A = [t]; },
      () => { gA(A); gone(t1); show(skel); skel.classList.add('grow'); mk(m, 'mike_tq'); },
      () => { const l = lens('fossil_big', 560, 300, 150); show(l); const r0 = ring(560, 300, 175, 300); const t = tag(L('硬硬的，像石頭', 'Hard like stone'), 320, 130, 470, 250, C.o, 600, 44); mk(m, 'mike_front'); A = [l, t, r0]; },
      () => { gA(A); A.forEach(e => e.remove && later(700, () => e.remove())); const q = tx('？', 1000, 230, 220, C.r); show(q); q.classList.add('pulse'); const t = tx(L('骨頭 ➜ 石頭？', 'Bone ➜ stone?'), 640, 120, 66, C.b); show(t, 400); mk(m, 'mike_think'); }
    ];
  },
  // 1 留下硬硬的部分 (5)
  () => {
    setBg('bg_river', { blur: 0 }); title(1);
    const m = mike(1420, 600, 380, 'mike_tq');
    const dino = sp('dino_live', 700, 640, 620), rest = sp('dino_rest', 700, 720, 640), bones = sp('bones_pile', 700, 730, 600);
    let A = [];
    return [
      () => { mk(m, 'mike_tq'); show(dino); cross(dino, 150, 700, 3.2, { once: true, hop: 3, hopH: 18 }); const t = tx(L('很久很久以前……', 'Long, long ago...'), 640, 200, 56, C.br); show(t, 300); A = [t]; },
      () => { gA(A); gone(dino); show(rest, 500); mk(m, 'mike_front'); },
      () => { show(bones); bones.style.zIndex = 4; fadeOut(rest, 200); const t = tag(L('軟軟的肉慢慢不見', 'Soft parts go away'), 520, 230, 640, 680, C.p, 1200, 48); A = [t]; mk(m, 'mike_tq'); },
      () => { gA(A); const b = sp('bone', 480, 360, 300), th = sp('tooth', 920, 360, 110); show([b, th]); const r1 = ring(480, 360, 180, 300), r2 = ring(920, 360, 110, 500);
        const lb = labels([b, th], 520, [L('骨頭', 'bone'), L('牙齒', 'tooth')], C.br, 48); show(lb, 600); A = [b, th, r1, r2, ...lb]; },
      () => { gA(A); const t1 = tx(L('硬的部分 ✔ 容易留下來', 'Hard parts ✔ stay'), 680, 190, 52, C.g); const t2 = tx(L('軟的部分 ✘ 很難留下來', 'Soft parts ✘ go away'), 680, 300, 52, C.r); show(t1); show(t2, 900); mk(m, 'mike_happy'); }
    ];
  },
  // 2 蓋上泥沙棉被 (5)
  () => {
    setBg('bg_river', { blur: 0 }); title(2);
    const m = mike(1430, 560, 360, 'mike_tq');
    const bones = sp('bones_pile', 640, 730, 560, { show: true });
    const blanket = sp('mud_cover', 640, 700, 680, { z: 7 }); blanket.style.transformOrigin = '50% 100%';
    let A = [], flow = [];
    return [
      () => { mk(m, 'mike_tq'); flow = mudFlow(28, 800); const t = tx(L('泥巴和沙子來了！', 'Here come mud and sand!'), 640, 220, 54, C.br); show(t, 300); A = [t]; },
      () => { gA(A); show(blanket); blanket.classList.add('grow'); later(1200, () => bones.style.opacity = 0); const t = tx(L('泥沙棉被', 'A mud blanket'), 640, 480, 56, C.br);  show(t, 1400); A = [t]; },
      () => { flow.forEach(f => f.remove()); const t = tx('⏱ ' + L('快快蓋好！', 'Cover it fast!'), 640, 260, 64, C.o); show(t); t.classList.add('pulse'); const r3 = ring(640, 700, 360, 400); const t2 = tx('🛡️ ' + L('骨頭不會被弄壞', 'The bones stay safe'), 640, 380, 46, C.g); show(t2, 900); A = A.concat([t, t2, r3]); mk(m, 'mike_front'); },
      () => { gA(A); const b = sp('bone', 1130, 760, 240); show(b); rain(36); fadeOut(b, 1600); b.style.filter = 'blur(0)'; later(1700, () => b.style.filter = 'blur(6px) grayscale(1)');
        const t = tx(L('沒蓋住 ✘', 'Not covered ✘'), 1130, 640, 52, C.r); show(t, 500); A = [t]; mk(m, 'mike_think'); },
      () => { gA(A); gone([bones]); gone(blanket); const ks = ['fish', 'jellyfish', 'dino_live', 'trilobite', 'fish', 'jellyfish', 'dino_live', 'trilobite', 'fish'];
        const it = ks.map((k, i) => sp(k, 220 + (i % 5) * 230, 360 + Math.floor(i / 5) * 230, k === 'dino_live' ? 210 : 140)); it.forEach((e, i) => { e.style.filter = 'grayscale(1)'; e.style.opacity = .35; show(e, i * 120); });
        const f = sp('fossil_bone', 220 + 4 * 230, 590, 200); show(f, 1300); ring(f._x, f._y, 120, 1500);
        const t = tx(L('化石很難得！', 'Fossils are rare!'), 640, 800, 60, C.o); show(t, 1700); mk(m, 'mike_tq'); }
    ];
  },
  // 3 一層一層疊起來 (5)
  () => {
    setBg('bg_river', { blur: 0 }); title(3);
    const m = mike(1440, 300, 300, 'mike_tq');
    const soft = block('strata_soft'), rock = block('strata_rock'); rock.style.opacity = 0;
    const bone = sp('bone', 640, 830, 280, { show: true, z: 6 });
    let top = 780; const T = y => { top = y; [soft, rock].forEach(e => e.style.clipPath = `inset(${y - 360}px 0 0 0)`); };
    T(780); later(80, () => [soft, rock].forEach(e => e.classList.add('blkT')));
    let A = [];
    return [
      () => { mk(m, 'mike_tq'); T(650); const t = tx(L('一年又一年……', 'Year after year...'), 640, 160, 54, C.br); show(t, 200); A = [t]; },
      () => { gA(A); T(520); const c = sp('cake', 1180, 300, 280); show(c, 600); const t = tx(L('千層蛋糕', 'layer cake'), 1180, 460, 48, C.o); show(t, 900); A = [c, t]; },
      () => { gA(A); const ar_ = [400, 640, 880].map((x, i) => { const t = tx('⬇', x, top - 70, 90, C.r); show(t, i * 200); t.classList.add('pulse'); return t; });
        const t = tx(L('好重喔！', 'So heavy!'), 640, 160, 54, C.r); show(t, 600); A = ar_.concat(t); mk(m, 'mike_front'); },
      () => { gA(A); rock.style.opacity = 1; const t = tag(L('變成石頭', 'turns to rock'), 1100, top - 70, 1000, 820, C.o, 900, 54); A = [t]; mk(m, 'mike_tq'); },
      () => { gA(A); T(400); const h = sp('hourglass', 1180, 220, 170); show(h); h.classList.add('spin'); const t = tx(L('很久很久……', 'A very long time...'), 640, 160, 58, C.p); show(t, 300); mk(m, 'mike_think'); }
    ];
  },
  // 4 骨頭變成石頭 (5)
  () => {
    setBg('bg_river', { blur: 0 }); title(4);
    const m = mike(1440, 300, 300, 'mike_tq');
    const rock = block('strata_rock'); rock.style.clipPath = 'inset(40px 0 0 0)';
    const bone = sp('bone', 640, 800, 300, { show: true, z: 6 });
    let A = [], paths = [];
    return [
      () => { mk(m, 'mike_tq'); const s = svg(); s.style.zIndex = 9; s.setAttribute('viewBox', '0 0 1600 1000'); s.style.height = '1000px';
        ['M40 440 C300 480 300 680 560 760 S900 820 1000 900', 'M1600 470 C1300 520 1200 640 900 740 S700 800 640 800', 'M200 620 C400 680 480 800 640 800'].forEach((d, i) => {
          const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); p.setAttribute('stroke', '#3aa0ff'); p.setAttribute('stroke-width', 12); p.setAttribute('fill', 'none'); p.setAttribute('stroke-linecap', 'round'); p.dataset.keep = 1; p.style.opacity = 0; p.style.transition = 'opacity .6s'; s.appendChild(p); later(300 + i * 400, () => p.style.opacity = .9); paths.push(p); });
        const t = tx(L('地底下的水', 'Underground water'), 640, 170, 54, C.b); show(t, 300); A = [t]; },
      () => { gA(A); const p = panel(330, 260, 300, 300, { z: 14 }); show(p); const d = sp('drop', 330, 260, 150, { z: 15 }); show(d, 200);
        const t = tx(L('看不見的石頭成分', 'invisible rock materials'), 330, 450, 40, C.b, { z: 16 }); show(t, 600); A = [p, d, t]; },
      () => { const p = panel(980, 260, 300, 300, { z: 14 }); show(p); const c = sp('sugar_cup', 980, 250, 180, { z: 15 }); show(c, 200); later(1800, () => setK(c, 'sugar_cup2'));
        const t = tx(L('糖溶在水裡', 'sugar in water'), 980, 450, 40, C.o, { z: 16 }); show(t, 600); A = A.concat([p, c, t]); mk(m, 'mike_front'); },
      () => { gA(A); paths.forEach(p => p.style.opacity = .35); const p = panel(700, 560, 820, 460, { z: 14 }); show(p); const big = sp('bone_big', 700, 560, 640, { z: 15 }); show(big, 200); A = [p, big];
        [[260, 420], [1140, 460], [300, 720], [1120, 700]].forEach((xy, i) => { const d = sp('drop', xy[0], xy[1], 70, { z: 16 }); show(d, 400 + i * 300); later(500 + i * 300, () => { d.style.transition = 'left 2s ease-in, top 2s ease-in, opacity 2.2s'; d.style.left = (640 + i * 30) + 'px'; d.style.top = (520 + (i % 2) * 40) + 'px'; d.style.opacity = 0; }); });
        mk(m, 'mike_tq'); this_big = big; },
      () => { const big = this_big; later(300, () => { setK(big, 'fossil_big'); big.classList.add('glow'); }); const t = tx(L('變成化石了！', 'A fossil!'), 700, 250, 72, C.o, { z: 20 }); show(t, 600); confetti(40); mk(m, 'mike_happy', 400); }
    ];
  },
  // 5 海裡的三葉蟲 (5)
  () => {
    setBg('bg_sea', { blur: 0 }); title(5);
    const m = mike(1440, 560, 360, 'mike_tq');
    let A = [];
    const big = sp('trilobite', 700, 480, 270, { z: 7 });
    return [
      () => { mk(m, 'mike_tq'); const tr = [[200, 830, 120, 9], [600, 860, 100, 11], [950, 820, 130, 8]].map(([x, y, w, d], i) => { const e = sp('trilobite', x, y, w); e.style.rotate = '90deg'; show(e, i * 300); cross(e, x - 150, x + 250, d, { delay: i }); return e; });
        A = tr; },
      () => { gA(A); const bar = el('div', '', { position: 'absolute', left: '200px', top: '560px', width: '960px', height: '22px', borderRadius: '11px', background: '#ffd43b', boxShadow: '0 0 0 5px #1f5f93', zIndex: 10, opacity: 0, transition: 'opacity .6s' }); later(50, () => bar.style.opacity = 1);
        const ar_ = tx('➜', 1190, 568, 90, '#ffd43b'); show(ar_); const t0 = sp('trilobite', 330, 420, 110); t0.style.rotate = '90deg'; const d0 = sp('dino_live', 950, 420, 300);
        show(t0, 300); show(d0, 1500); const l1 = tx(L('三葉蟲 先出現', 'Trilobites first'), 330, 640, 46, '#12406b');  show(l1, 500);
        const l2 = tx(L('恐龍 後來才出現', 'Dinosaurs later'), 950, 640, 46, '#12406b');  show(l2, 1700);
        const t = tx(L('時間', 'time'), 680, 700, 46, '#12406b');  show(t, 200); A = [bar, ar_, t0, d0, l1, l2, t]; },
      () => { gA(A); big._nofocus = true; show(big); const W = big._w, H = big._h, X = big._x - W / 2, Y = big._y - H / 2;
        const bands = [[.10, .38, '#4dabf7'], [.38, .62, '#ff922b'], [.62, .90, '#4dabf7']].map(([a, b, c], i) => { const e = el('div', 'band', { left: (X + a * W) + 'px', width: ((b - a) * W) + 'px', top: (Y + .16 * H) + 'px', height: (.70 * H) + 'px', background: c, opacity: 0 }); later(700 + i * 600, () => e.style.opacity = .4); return e; });
        const ns = [.24, .50, .76].map((a, i) => { const n = num(i + 1, X + a * W, Y + 10); show(n, 700 + i * 600); return n; });
        A = bands.concat(ns); mk(m, 'mike_front'); },
      () => { gA(A); big.classList.add('fade3'); big.style.filter = 'grayscale(1)'; big.style.opacity = .45; const t = tx(L('現在找不到活的了', 'None alive today'), 700, 170, 56, '#12406b');  show(t, 500); A = [t]; mk(m, 'mike_think'); },
      () => { gA(A); const s = el('div', 'cover', { left: '360px', width: '680px', bottom: (1000 - 760) + 'px', height: '0px', background: 'linear-gradient(#e6cf9a,#c9ad73)', opacity: .96, zIndex: 9 }); later(100, () => s.style.height = '460px');
        later(2400, () => { gone(big); s.style.opacity = 0; const f = sp('trilobite_fossil', 700, 480, 340, { z: 10 }); show(f); f.classList.add('glow'); const t = tx(L('三葉蟲化石', 'Trilobite fossil'), 700, 740, 52, '#12406b');  show(t, 300); });
        mk(m, 'mike_happy', 2400); }
    ];
  },
  // 6 找到化石了 (5)
  () => {
    setBg('bg_hill', { blur: 0 }); title(6);
    const m = mike(170, 640, 340, 'mike_front');
    const fos = sp('skel_fossil', 800, 650, 460, { show: true, z: 6 });
    fos.classList.add('fade3'); fos.style.opacity = .12; fos.style.filter = 'blur(2px)';
    let A = [];
    return [
      () => { mk(m, 'mike_front'); wind(10); rain(30); const t = tx('🌬️ 🌧️', 800, 300, 90, C.b); show(t); A = [t]; },
      () => { gA(A); fos.style.opacity = 1; fos.style.filter = 'none'; const r4 = ring(800, 650, 280, 2400); const t = tx(L('化石露出來了！', 'The fossil shows up!'), 800, 330, 60, C.o); show(t, 2600); A = [t, r4]; mk(m, 'mike_happy', 2600); },
      () => { gA(A); const s = spH('scientist', 1230, 660, 380); show(s); const b = sp('brush', 980, 600, 180, { z: 9 }); show(b, 500); later(600, () => wiggle(b, 10, 9));
        const t = tx(L('輕輕刷', 'brush gently'), 980, 480, 48, C.g); show(t, 900); A = [s, b, t]; mk(m, 'mike_tq'); m.style.scale = '-1 1'; },
      () => { gA(A); fos.classList.add('fade3'); fos.style.opacity = .25; const f = sp('footprint_fossil', 600, 560, 300, { z: 9 }), e = sp('dino_egg', 1020, 560, 220, { z: 9 });
        const p1 = panel(600, 580, 360, 360, { z: 8 }), p2 = panel(1020, 580, 300, 360, { z: 8 }); show([p1, p2]); show(f, 300); show(e, 700);
        show(labels([f, e], 820, [L('腳印化石', 'footprint'), L('恐龍蛋化石', 'egg')], C.br, 44), 900); A = [f, e, p1, p2]; mk(m, 'mike_front'); m.style.scale = ''; },
      () => { const t = tx('🙋 ' + L('發現化石，告訴大人！', 'Tell a grown-up!'), 820, 300, 60, C.p); show(t); t.classList.add('pulse'); mk(m, 'mike_happy'); }
    ];
  },
  // 7 複習：化石形成記 (5)
  () => {
    setBg('bg_review', { blur: 0 }); title(7);
    const m = mike(1380, 640, 400, 'mike_happy');
    const xs = [230, 610, 990, 1370], ks = ['bones_pile', 'mud_cover', 'strata', 'dig'], lb = [L('骨頭留下', 'Bones stay'), L('泥沙蓋住', 'Mud covers'), L('變成石頭', 'Turns to rock'), L('化石露出', 'Fossil shows')];
    const cards = xs.map((x, i) => { const p = panel(x, 430, 330, 330, { z: 6 }); const s = sp(ks[i], x, 430, ks[i] === 'bones_pile' ? 290 : 270, { z: 7 }); const n = num(i + 1, x - 140, 280); const t = tx(lb[i], x, 650, 44, C.br); return [p, s, n, t]; });
    const arrows = [420, 800, 1180].map(x => tx('➜', x, 430, 60, C.o));
    const step = i => { const [p, s, n, t] = cards[i]; show(p); show(s, 200); show(n, 300); show(t, 500); if (i) show(arrows[i - 1]); };
    return [
      () => { step(0); },
      () => { step(1); },
      () => { step(2); },
      () => { step(3); },
      () => { cards.flat().forEach(e => { e.style.transition = 'opacity .8s'; e.style.opacity = .25; }); arrows.forEach(a => a.style.opacity = .25);
        const t = tx('🎉 ' + L('解鎖新知識！', 'New knowledge!'), 640, 420, 80, C.o); show(t, 300); t.classList.add('pulse'); mikeTo(m, 1200, 600); mk(m, 'mike_happy'); bob(m, 10, 3); confetti(70); }
    ];
  },
];
// 暫停後再按播放，播放器會重跑「目前這一句」的動畫。
// 重跑前先收掉這一句上一次放上去的字、圖和指示線，避免同樣的字疊兩層。
let __rerunOb = null;
SCENES.forEach((f, i) => {
  SCENES[i] = () => {
    if (__rerunOb) __rerunOb.disconnect();
    const steps = f(); if (!Array.isArray(steps)) return steps;
    const made = {}; let cur = -1;
    const own = t => t === stage || (t && t.classList && t.classList.contains('lines'));
    const keep = recs => recs.forEach(r => { if (cur < 0 || !own(r.target)) return; r.addedNodes.forEach(n => { if (n.nodeType === 1 && !(n.classList && n.classList.contains('lines'))) made[cur].push(n); }); });
    const ob = __rerunOb = new MutationObserver(keep); ob.observe(stage, { childList: true, subtree: true });
    return steps.map((s, k) => () => {
      keep(ob.takeRecords());
      if (made[k]) made[k].forEach(n => { n._v = (n._v || 0) + 1; if (n.isConnected) n.remove(); });
      made[k] = []; cur = k; s();
      keep(ob.takeRecords());
    });
  };
});
