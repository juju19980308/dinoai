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
const SCENES = [
  // 0 intro (2)
  () => {
    setBg('bg_school');
    const t1 = tx(L('多采多姿的植物', 'The Wonderful World of Plants'), 800, 200, EN ? 82 : 104, C.g, { show: true });
    const kid = sp('kid_wave', 1330, 600, 250), pot = sp('vinca_pot', 330, 660, 250), az = sp('azalea', 620, 700, 230);
    return [
      () => { show([pot, az, kid]); sway(pot, 2, 2); sway(az, 2, 2.4); },
      () => { gone([pot, az]); const it = row(['leaf_heart', 'vinca_stem', 'taproot', 'vinca_flower', 'guava', 'rice'], 560, [150, 140, 120, 150, 150, 160], 160, 1040);
        show(it); show(labels(it, 730, [L('葉', 'leaf'), L('莖', 'stem'), L('根', 'root'), L('花', 'flower'), L('果實', 'fruit'), L('生活', 'life')], C.o, 36), 400); }
    ];
  },
  // 1 living / non-living (4)
  () => {
    setBg('bg_banyan', { blur: 2 }); title(1);
    let A = [];
    return [
      () => { const g = row(['g1', 'g2', 'g3', 'g4', 'g5'], 520, 200, 260, 1340); g.forEach((e, i) => show(e, i * 450)); const t = tx(L('生物：會長大，也會死亡', 'Living things grow and die'), 800, 820, 50, C.g); show(t, 1800); A = g.concat(t); },
      () => { gone(A); const b = sp('butterfly', 300, 380, 260), s = sp('sparrow', 900, 600, 280); show([b, s]); cross(b, 200, 1400, 7, { wave: 50, waveS: 4 }); cross(s, 900, 1300, 3, { hop: 4, hopH: 60, delay: 1 });
        const t = tx(L('動物：會移動、會吃東西', 'Animals move and eat'), 800, 820, 50, C.o); show(t, 500); A = [b, s, t]; },
      () => { gone(A); const b = sp('banyan', 470, 500, 470), x = sp('ixora', 1140, 560, 360); show([b, x]); b.classList.add('grow'); x.classList.add('grow');
        const t = tx(L('植物：不會移動，會慢慢長大', 'Plants stay still but grow slowly'), 800, 830, 48, C.g); show(t, 600); A = [b, x, t]; },
      () => { gone(A); const it = row(['rock', 'slide', 'bench'], 520, [320, 300, 360], 330, 1270); show(it);
        show(labels(it, 730, [L('石頭', 'rock'), L('溜滑梯', 'slide'), L('鐵椅', 'bench')], C.b, 40), 400);
        show(tx(L('非生物：沒有生命，不會長大', 'Non-living: not alive, do not grow'), 800, 835, 48, C.r), 1000); }
    ];
  },
  // 2 plant body (3)
  () => {
    setBg('bg_greenhouse', { blur: 3 }); title(2);
    let A = [];
    return [
      () => { const it = row(['camphor', 'bidens', 'vinca_pot', 'morning_glory'], 470, [330, 300, 250, 220], 260, 1340); show(it);
        const t = tx(L('外形不一樣，大多有根、莖、葉', 'Different shapes — most have roots, stems, leaves'), 800, 820, EN ? 42 : 48, C.g); show(t, 900); A = it.concat(t); },
      () => { gone(A); const v = spH('vinca_whole', 560, 480, 760); show(v, 300);
        const P = [['花', 'flower', .28, .08, 230, 150, C.p], ['果實', 'fruit', .7, .22, 1000, 170, C.o], ['葉', 'leaf', .12, .42, 170, 400, C.g], ['莖', 'stem', .5, .6, 1000, 500, C.br], ['根', 'root', .5, .85, 1000, 700, C.b]];
        P.forEach((p, i) => { const [x, y] = at(v, p[2], p[3]); tag(L(p[0], p[1]), p[4], p[5], x, y, p[6], 900 + i * 450, 44); });
        later(3400, () => { const l = lens('vinca_seeds', 1330, 360, 150); show(l); show(tx(L('種子', 'seeds'), 1330, 560, 44, C.r)); }); A = [v]; },
      () => { const l = lens('vinca_pod', 1330, 650, 130); show(l); show(tx(L('果實成熟 → 種子露出來', 'Ripe fruit → seeds come out'), 1170, 840, 40, C.o), 400); }
    ];
  },
  // 3 functions (3)
  () => {
    setBg('bg_school', { blur: 3 }); title(3);
    let A = [];
    return [
      () => { const lf = sp('leaf_sun', 850, 470, 440); show(lf); A = [lf].concat(sun(7, 60, 40, 820, 18, 52)); lf.classList.add('pulse');
        const t = tx(L('葉：陽光 → 製造養分', 'Leaves: sunlight → food'), 850, 810, 52, C.g); show(t, 800); A.push(t); },
      () => { gone(A); stage.querySelectorAll('.beam,.ray').forEach(e => e.remove()); const v = spH('vinca_whole', 620, 480, 740); show(v); sway(v, 2.5, 1.6);
        const [x, y] = at(v, .5, .58); ring(x, y, 70, 600); const t = tx(L('莖：支撐植物的身體', 'Stems hold up the plant'), 1180, 470, 50, C.br); show(t, 800); A = [v, t]; },
      () => { clearAll(); const p = sp('plant_soil', 560, 500, 470); show(p, 300); const l = lens('root_water', 1180, 420, 170); show(l, 800);
        const t = tx(L('根：吸收水分、抓住土壤', 'Roots: take in water, hold the soil'), 800, 830, 48, C.b); show(t, 1000); rain(18); }
    ];
  },
  // 4 leaf features (4)
  () => {
    setBg('bg_banyan', { blur: 4 }); title(4);
    let A = [];
    return [
      () => { const a = sp('leaf_heart', 330, 470, 300), b = sp('leaf_serrate', 800, 470, 290), c = lens('vein_close', 1270, 470, 160); show([a, b, c]);
        A = [a, b, c].concat(labels([a, b, { _x: 1270 }], 720, [L('葉形', 'shape'), L('葉緣', 'edge'), L('葉脈', 'veins')], [C.o, C.g, C.b], 46)); show(A.slice(3), 500); },
      () => { gone(A); const a = sp('leaf_heart', 480, 460, 380), b = sp('leaf_palm', 1120, 460, 420); show([a, b]);
        A = [a, b, tx(L('像愛心', 'like a heart'), 480, 760, 46, C.r), tx(L('像手掌', 'like a hand'), 1120, 760, 46, C.o)]; show(A.slice(2), 500); },
      () => { gone(A); const a = sp('leaf_smooth', 480, 460, 340), b = sp('leaf_serrate', 1120, 460, 330); show([a, b]); ring(...at(b, .82, .35), 70, 900);
        A = [a, b, tx(L('平滑', 'smooth'), 480, 760, 46, C.g), tx(L('有鋸齒', 'toothed'), 1120, 760, 46, C.o)]; show(A.slice(2), 500); },
      () => { clearAll(); const p = sp('leaf_petiole', 560, 470, 400); show(p, 300);
        tag(L('葉柄', 'petiole'), 230, 760, ...at(p, .12, .9), C.o, 900, 46); tag(L('葉脈', 'vein'), 950, 220, ...at(p, .55, .3), C.b, 1500, 46);
        later(1900, () => show(lens('vein_close', 1260, 520, 170))); }
    ];
  },
  // 5 net / parallel veins (2)
  () => {
    setBg('bg_banyan', { blur: 4 }); title(5);
    return [
      () => { const a = sp('leaf_banyan', 400, 470, 350); show(a); const l = lens('vein_close', 800, 470, 130); show(l, 600);
        show(tx(L('網狀脈：像網子交錯', 'Net veins cross like a net'), 450, 760, 42, C.g), 900); show(tx(L('榕樹', 'banyan'), 400, 830, 38, C.br), 1200); },
      () => { const b = sp('leaf_lily', 1200, 470, 330); show(b); const [x, y] = at(b, .5, .5); ring(x, y, 110, 700);
        show(tx(L('平行脈：直直排列', 'Parallel veins: straight lines'), 1180, 760, 42, C.b), 600); show(tx(L('百合', 'lily'), 1200, 830, 38, C.br), 900); }
    ];
  },
  // 6 phyllotaxy (4)
  () => {
    setBg('bg_greenhouse', { blur: 4 }); title(6);
    let A = [];
    return [
      () => { const n = sp('node', 800, 480, 440); show(n); const [x, y] = at(n, .5, .47); ring(x, y, 90, 600); tag(L('節', 'node'), 1250, 300, x + 60, y, C.o, 900, 56); A = [n]; },
      () => { clearAll(); A = row(['alternate', 'opposite', 'whorled'], 470, 330, 330, 1270); show(A); show(tx(L('葉序：葉子怎麼排', 'Leaf arrangement'), 800, 820, 48, C.g), 900); },
      () => { const T = [[L('互生：一片', 'alternate: 1')], [L('對生：兩片', 'opposite: 2')], [L('輪生：三片以上', 'whorled: 3+')]];
        stage.querySelectorAll('.tx:not(.ttl)').forEach(e => gone(e)); A.forEach((s, i) => later(i * 2600, () => { s.classList.add('pulse'); later(2400, () => s.classList.remove('pulse')); }));
        labels(A, 760, T.map(t => t[0]), [C.o, C.b, C.p], 42).forEach((e, i) => show(e, i * 2600)); },
      () => { sun(6, 40, 30, 700, 25, 60); A.forEach(s => s.classList.add('pulse')); show(tx(L('照到更多陽光 ☀️', 'Get more sunlight ☀️'), 800, 850, 48, C.o), 500); }
    ];
  },
  // 7 buds (3)
  () => {
    setBg('bg_greenhouse', { blur: 4 }); title(7);
    let A = [];
    return [
      () => { const b = sp('bud_top', 500, 480, 230); show(b); b.classList.add('grow');
        const it = [sp('alternate', 900, 470, 180), sp('leaf_heart', 1130, 470, 150), sp('vinca_flower', 1350, 470, 170)]; it.forEach((e, i) => show(e, 900 + i * 500));
        const t = tx(L('芽 → 枝條、葉子、花', 'bud → branch, leaves, flower'), 900, 780, 46, C.g); show(t, 600); A = [b, t, ...it]; },
      () => { gone(A); const b = sp('bud_top', 520, 480, 260); show(b); tag(L('頂芽', 'terminal bud'), 900, 250, ...at(b, .55, .2), C.o, 600, 50); A = [b]; },
      () => { const b = sp('bud_side', 1180, 500, 360); show(b); tag(L('側芽（腋芽）', 'side bud'), 1180, 830, ...at(b, .25, .5), C.p, 600, 46); }
    ];
  },
  // 8 stems (4)
  () => {
    setBg('bg_forest', { blur: 3 }); title(8);
    let A = [];
    return [
      () => { A = row(['camphor', 'banyan', 'kapok'], 470, [380, 400, 380], 320, 1280); show(A); A.push(tx(L('木本莖：高大粗壯', 'Woody stems: tall and thick'), 800, 790, 50, C.br)); show(A[3], 700); },
      () => { gone(A); A = row(['vinca_pot', 'bidens'], 540, [280, 340], 480, 1120); show(A); A.forEach(e => sway(e, 3, 3)); A.push(tx(L('草本莖：矮小柔軟', 'Herbaceous stems: short and soft'), 800, 820, 50, C.g)); show(A[2], 600); },
      () => { gone(A); A = row(['morning_glory', 'loofah'], 490, [260, 400], 480, 1120); show(A); A.push(tx(L('藤本莖：纏繞、攀爬', 'Vine stems: wrap and climb'), 800, 820, 50, C.p)); show(A[2], 600); },
      () => { gone(A); const t = spH('camphor', 520, 450, 620), s = sp('bidens', 1080, 690, 220); show([t, s]); sun(6, 60, 20, 640, 15, 45);
        show(tx(L('樹長得高 → 不會被擋到陽光', 'Tall trees get sunlight'), 800, 850, 46, C.o), 800); }
    ];
  },
  // 9 trunks (5)
  () => {
    setBg('bg_banyan', { blur: 4 }); title(9);
    let A = [];
    const bk = (k, x) => { const e = spH(k, x, 440, 470, { cls: 'ph' }); return e; };
    return [
      () => { const k = sp('kid_tree', 800, 520, 470); show(k); A = [k, tx(L('仔細觀察樹幹 🔍', 'Look closely 🔍'), 800, 830, 50, C.g)]; show(A[1], 500); },
      () => { gone(A); const a = bk('bark_lines', 350); show(a); show(tx(L('縱紋（樟樹）', 'lines (camphor)'), 350, 740, 40, C.br), 400); },
      () => { const b = bk('bark_spines', 800); show(b); show(tx(L('瘤刺（木棉）', 'spines (kapok)'), 800, 740, 40, C.r), 400); },
      () => { const c = bk('bark_lenticels', 1250); show(c); show(tx(L('皮孔', 'lenticels'), 1250, 740, 40, C.b), 400); },
      () => { const s = stage.querySelectorAll('.sp')[1]; if (s) s.classList.add('shake'); show(tx('⚠️ ' + L('不要摸尖刺、會分泌乳汁的植物', 'Do not touch spines or milky sap'), 800, 840, EN ? 42 : 46, C.r)); }
    ];
  },
  // 10 roots (3)
  () => {
    setBg('bg_farm', { blur: 3 }); title(10);
    let A = [];
    return [
      () => { const r = spH('taproot', 450, 480, 620); show(r); tag(L('主根', 'main root'), 760, 380, ...at(r, .5, .55), C.o, 700, 42); tag(L('側根', 'side roots'), 150, 640, ...at(r, .25, .65), C.b, 1300, 42);
        const t = tx(L('軸根', 'taproot'), 450, 840, 52, C.br); show(t, 1700); A = [r, t]; },
      () => { const r = spH('fibrous', 1150, 480, 620); show(r); const t = tx(L('鬚根：像鬍鬚', 'fibrous roots: like a beard'), 1150, 840, 46, C.g); show(t, 600); A.push(r, t); },
      () => { clearAll(); const a = sp('banyan_roots', 470, 470, 560), b = sp('grass_roots', 1150, 540, 520); show([a, b], 300);
        show(tx(L('榕樹：根深，長得高', 'Banyan: deep roots, tall tree'), 470, 830, 40, C.br), 900); show(tx(L('牛筋草：根淺，矮矮的', 'Goosegrass: shallow roots, short'), 1150, 830, 40, C.g), 1500); }
    ];
  },
  // 11 experiment (4)
  () => {
    setBg('bg_greenhouse', { blur: 4 }); title(11);
    let A = [], J, M;
    return [
      () => { const k = sp('kid_water', 1150, 520, 420); show(k); const q = tx('❓', 520, 430, 160, C.o); show(q, 500); q.classList.add('pulse');
        const t = tx(L('澆水後，植物為什麼恢復活力？', 'Why does water make plants healthy?'), 620, 760, EN ? 40 : 46, C.p); show(t, 700); A = [k, q, t]; },
      () => { gone(A); J = spH('jar_full', 800, 470, 600); show(J); const [x, y] = at(J, .17, .59); M = el('div', 'mark', { left: x - 30 + 'px', top: y + 'px', width: J._w * .66 + 60 + 'px', opacity: 0 }); later(900, () => M.style.opacity = 1);
        show(tx(L('在水面做記號', 'Mark the water line'), 1300, y, 42, C.r), 1100); },
      () => { J.style.opacity = 0; const J2 = spH('jar_low', 800, 470, 600, { show: true }); J2.style.opacity = 0; later(80, () => J2.style.opacity = 1);
        show(tx('⏰ ' + L('過一段時間', 'After a while'), 330, 300, 44, C.b)); show(tx(L('水變少了！', 'Less water!'), 330, 620, 54, C.r), 1200); },
      () => { const l = lens('root_water', 330, 450, 150); stage.querySelectorAll('.tx:not(.ttl)').forEach(e => { if (/水變少|Less/.test(e.textContent) || /過一段|After/.test(e.textContent)) gone(e); }); show(l, 400);
        show(tx(L('結論：水是由根吸收的', 'Roots take in water'), 800, 850, 50, C.g), 700); }
    ];
  },
  // 12 flower parts (4)
  () => {
    setBg('bg_school', { blur: 4 }); title(12);
    let F;
    return [
      () => { F = sp('flower_cut', 620, 480, 500); show(F);
        tag(L('花瓣', 'petal'), 180, 230, ...at(F, .12, .3), C.r, 700, 44); tag(L('雄蕊', 'stamen'), 1050, 260, ...at(F, .6, .28), C.o, 1300, 44);
        tag(L('雌蕊', 'pistil'), 950, 150, ...at(F, .5, .05), C.p, 1900, 44); tag(L('花萼', 'sepal'), 200, 760, ...at(F, .3, .85), C.g, 2500, 44); },
      () => { const l = lens('stamen', 1300, 470, 170); show(l); show(tx(L('雄蕊頂端有花粉', 'Pollen on top of the stamen'), 1260, 700, 40, C.o), 500); },
      () => { const l = lens('sepal', 1300, 470, 170, { z: 9 }); show(l); stage.querySelectorAll('.tx:not(.ttl)').forEach(e => { if (/花粉|Pollen/.test(e.textContent)) gone(e); });
        show(tx(L('花萼：綠色，保護花', 'Sepals: green, protect'), 1260, 700, 40, C.g), 500); },
      () => { clearAll(); const it = row(['guava_flower', 'guava_young', 'guava'], 470, [300, 280, 260], 330, 1270); it.forEach((e, i) => show(e, i * 700));
        show(tx(L('花的功能：繁衍後代', 'Flowers make new plants'), 800, 800, 52, C.p), 1600); }
    ];
  },
  // 13 colors & smells (4)
  () => {
    setBg('bg_school', { blur: 3 }); title(13);
    let A = [];
    return [
      () => { const a = sp('azalea', 450, 470, 440); show(a); a.classList.add('pulse'); A = [a, tx(L('鮮豔：杜鵑', 'Bright: azalea'), 450, 760, 48, C.r)]; show(A[1], 500); },
      () => { const o = sp('orange_jasmine', 1150, 470, 400); show(o); A.push(o, ...scents(1150, 300, 4, '〰️'), tx(L('香味：月橘', 'Sweet smell: orange jasmine'), 1150, 760, 44, C.g)); show(A[A.length - 1], 500); },
      () => { gone(A); stage.querySelectorAll('.scent').forEach(e => e.remove()); const f = sp('bee_flower', 1050, 480, 480); show(f, 300);
        const b = sp('bee_up', 200, 300, 220); show(b); frames(b, ['bee_up', 'bee_down'], 120); cross(b, 200, 760, 3.5, { once: true, wave: 30, waveS: 6 });
        A = [f, b, tx(L('花蜜 → 蜜蜂來採蜜', 'Nectar → bees come'), 800, 820, 48, C.o)]; show(A[2], 900); },
      () => { gone(A); const it = row(['azalea', 'ixora', 'kapok', 'orange_jasmine'], 470, [270, 270, 270, 260], 260, 1340); show(it);
        show(labels(it, 680, ['🌸', '☀️', '🍂', '❄️'], C.o, 64), 500); show(tx(L('不同季節，開不同的花', 'Different seasons, different flowers'), 800, 820, 46, C.g), 1500); }
    ];
  },
  // 14 fruits & seeds (3)
  () => {
    setBg('bg_greenhouse', { blur: 4 }); title(14);
    let A = [];
    return [
      () => { const f = sp('guava_flower', 520, 470, 330), g = sp('guava_cut', 1100, 470, 300); show(f); show(g, 900);
        show(tx('➜', 810, 470, 90, C.o), 600); A = [f, g, tx(L('開花 → 結果實 → 果實裡有種子', 'Flower → fruit → seeds inside'), 800, 790, EN ? 42 : 46, C.g)]; show(A[2], 1300); },
      () => { clearAll(); const it = row(['guava_flower', 'guava_young', 'guava', 'guava_cut'], 450, [240, 230, 220, 230], 230, 1370); it.forEach((e, i) => show(e, i * 900));
        labels(it, 640, [L('開花', 'flower'), L('未成熟', 'young'), L('成熟', 'ripe'), L('切開：種子', 'cut: seeds')], [C.p, C.g, C.g, C.o], 38).forEach((e, i) => show(e, i * 900 + 300));
        later(3200, () => ring(...at(it[3], .5, .5), 100)); },
      () => { clearAll(); const p = sp('papaya', 470, 460, 380), l = sp('longan_open', 1130, 460, 310); show([p, l]);
        show(tx(L('木瓜：很多種子', 'Papaya: many seeds'), 470, 740, 44, C.o), 500); show(tx(L('龍眼：只有一顆', 'Longan: only one'), 1130, 740, 44, C.br), 1100); ring(...at(l, .55, .5), 80, 1300); }
    ];
  },
  // 15 seed dispersal (4)
  () => {
    setBg('bg_banyan', { blur: 3 }); title(15);
    let A = [];
    return [
      () => { A = row(['goldenrain', 'bird_guava', 'squirrel'], 480, [300, 320, 270], 330, 1270); show(A); A.push(tx(L('用不同方式傳播種子', 'Seeds travel in different ways'), 800, 790, 48, C.g)); show(A[3], 700); },
      () => { gone(A); const g = sp('goldenrain', 300, 460, 330); show(g); sway(g, 4, 3);
        const fs = [0, 1, 2].map(i => { const f = sp('goldenrain_fruit', 360, 380 + i * 90, 110); show(f, 300 + i * 500); cross(f, 380, 1500, 4 + i, { wave: 60, waveS: 2 + i, rot: 30, delay: i * .8 }); return f; });
        const wd = tx('🌬️', 600, 260, 100, C.b); show(wd, 200); A = [g, wd, ...fs, tx(L('臺灣欒樹：像小燈籠，靠風傳播', 'Golden rain tree: lanterns ride the wind'), 800, 820, EN ? 40 : 44, C.b)]; show(A[A.length - 1], 700); },
      () => { gone(A); const b = sp('bird_guava', 470, 480, 380), s = sp('squirrel', 1130, 480, 300); show([b, s]); bob(s, 8, 3); wiggle(b, 3, 4);
        A = [b, s, tx(L('動物吃果實，把種子帶到別處', 'Animals carry seeds away'), 800, 800, 46, C.o)]; show(A[2], 700); },
      () => { gone(A); const it = row(['g1', 'g2', 'g3', 'g4', 'g5'], 520, 200, 260, 1340); it.forEach((e, i) => show(e, i * 500));
        show(tx(L('落到適合的地方 → 長成新植物', 'A good place → a new plant'), 800, 820, 46, C.g), 2200); }
    ];
  },
  // 16 plants & life (5)
  () => {
    setBg('bg_farm', { blur: 3 }); title(16);
    let A = [];
    const grp = (keys, ws, head, col) => { gone(A); const it = row(keys, 470, ws, keys.length > 2 ? 300 : 520, keys.length > 2 ? 1300 : 1080); show(it);
      const t = tx(head, 800, 760, 60, col); show(t, 500); A = [...it, t]; };
    return [
      () => grp(['rice_plant', 'rice', 'orange', 'lettuce'], [300, 280, 250, 270], L('食 🍚', 'Food 🍚'), C.o),
      () => grp(['cotton', 'flax', 'tshirt'], [300, 300, 300], L('衣 👕', 'Clothes 👕'), C.b),
      () => grp(['cabin', 'chair'], [460, 300], L('住 🏠', 'Homes 🏠'), C.br),
      () => grp(['canoe', 'boardwalk'], [500, 400], L('行 🚣', 'Travel 🚣'), C.g),
      () => { gone(A); setBg('bg_greenhouse', { blur: 3 }); const k = sp('kid_smell', 520, 520, 420), b = sp('butterfly', 1100, 330, 200), s = sp('sparrow', 1150, 620, 230); show([k, b, s]);
        cross(b, 1000, 1350, 5, { wave: 40 }); show(tx(L('育和樂 🌳', 'Learning and fun 🌳'), 800, 820, 56, C.p), 600); }
    ];
  },
  // 17 special plants (3)
  () => {
    setBg('bg_greenhouse', { blur: 4 }); title(17);
    let A = [];
    return [
      () => { A = row(['mint', 'basil', 'lemongrass', 'rosemary'], 460, [250, 250, 250, 240], 260, 1340); show(A);
        A.push(...labels(A, 660, [L('薄荷', 'mint'), L('九層塔', 'basil'), L('香茅', 'lemongrass'), L('迷迭香', 'rosemary')], C.g, 38)); show(A.slice(4), 400);
        A.push(...scents(560, 260, 4, '〰️'), ...scents(1080, 260, 4, '〰️')); const t = tx(L('特殊氣味 → 料理', 'Special smells for cooking'), 800, 810, 46, C.o); show(t, 900); A.push(t); },
      () => { gone(A); stage.querySelectorAll('.scent').forEach(e => e.remove()); const r = sp('rock', 470, 480, 330), l = sp('lithops', 1130, 480, 330); show([r, l]);
        const q = tx('❓', 800, 470, 120, C.o); show(q, 300); later(2200, () => { gone(q); show(tx(L('生石花是植物！', 'Living stones are plants!'), 1130, 740, 46, C.g)); ring(...at(l, .5, .35), 120); }); A = [r, l]; },
      () => { clearAll(); const l = sp('lithops', 800, 480, 420); show(l, 300); tag(L('厚厚的葉子 → 保持水分', 'thick leaves keep water'), 360, 230, ...at(l, .4, .25), C.b, 800, 40);
        show(tx(L('像石頭 → 不被動物吃掉', 'Looks like a rock → stays safe'), 800, 830, 46, C.br), 1600); }
    ];
  },
  // 18 review (5)
  () => {
    setBg('bg_school', { blur: 2 }); title(18);
    let A = [];
    return [
      () => { const k = sp('kid_point', 800, 520, 300); show(k); A = [k]; },
      () => { gone(A); A = row(['root_water', 'vinca_stem', 'leaf_sun'], 450, [240, 220, 240], 330, 1270); show(A);
        show(labels(A, 650, [L('根：吸水、固定', 'roots: water, hold'), L('莖：支撐', 'stems: hold up'), L('葉：製造養分', 'leaves: make food')], [C.b, C.br, C.g], 38), 500); },
      () => { clearAll(); A = row(['leaf_banyan', 'morning_glory', 'taproot', 'fibrous'], 440, [220, 200, 160, 160], 260, 1340); show(A);
        show(labels(A, 660, [L('葉脈', 'veins'), L('藤本莖', 'vine'), L('軸根', 'taproot'), L('鬚根', 'fibrous')], [C.g, C.p, C.br, C.b], 38), 500); },
      () => { clearAll(); A = row(['vinca_flower', 'guava_cut', 'goldenrain_fruit', 'bird_guava'], 440, [220, 220, 180, 240], 260, 1340); show(A);
        show(labels(A, 660, [L('花', 'flower'), L('果實和種子', 'fruit + seeds'), L('風', 'wind'), L('動物', 'animals')], [C.p, C.o, C.b, C.br], 38), 500); },
      () => { clearAll(); const k = sp('kid_wave', 1250, 520, 300), p = sp('vinca_pot', 380, 600, 260); show([k, p]); confetti(50);
        show(tx(L('一起愛護植物！你學會了嗎？', 'Let us care for plants! Did you learn it?'), 800, 300, EN ? 52 : 62, C.g), 400); }
    ];
  }
];

