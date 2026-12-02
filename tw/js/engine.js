// ---------- engine ----------
let TICK = [], TIMERS = [], SVGL = null, BGL = null;
function later(ms, f) { TIMERS.push(setTimeout(f, ms)); }
(function loop(t) { TICK.slice().forEach(f => { try { f(t / 1000); } catch (e) { } }); requestAnimationFrame(loop); })(0);
function clearScene() { TICK = []; TIMERS.forEach(clearTimeout); TIMERS = []; stage.innerHTML = ''; SVGL = null; BGL = null; }
function ar(k) { const a = AR[k] || [1, 1]; return a[1] / a[0]; }
function el(tag, cls, css) { const e = document.createElement(tag); if (cls) e.className = cls; if (css) Object.assign(e.style, css); stage.appendChild(e); return e; }
function setBg(k, opt = {}) {
  const im = document.createElement('img'); im.className = 'bgimg'; im.src = IMGS[k]; im.style.opacity = 0;
  if (opt.blur != null) im.style.filter = `blur(${opt.blur}px) saturate(1.05)` + (opt.dark ? ` brightness(${opt.dark})` : '');
  stage.insertBefore(im, stage.firstChild);
  const old = BGL; BGL = im; requestAnimationFrame(() => requestAnimationFrame(() => { im.style.opacity = 1; }));
  if (old) later(900, () => old.remove());
  return im;
}
function plainBg(c1, c2) { const d = el('div', '', { position: 'absolute', inset: 0, background: `linear-gradient(${c1},${c2})` }); stage.insertBefore(d, stage.firstChild); BGL && BGL.remove(); BGL = d; return d; }
// sprite centered at (x,y) with width w
function sp(k, x, y, w, o = {}) {
  const h = w * ar(k); const e = el('img', 'sp' + (o.show ? '' : ' hid') + (o.cls ? ' ' + o.cls : ''), { left: (x - w / 2) + 'px', top: (y - h / 2) + 'px', width: w + 'px', zIndex: o.z || 5 });
  e.src = IMGS[k]; e._k = k; e._x = x; e._y = y; e._w = w; e._h = h; if (o.flip) e.style.scale = '-1 1';
  return e;
}
function at(e, rx, ry) { return [e._x - e._w / 2 + rx * e._w, e._y - e._h / 2 + ry * e._h]; }
function setK(e, k) { if (e._k !== k) { e.src = IMGS[k]; e._k = k; } }
function tx(s, x, y, size = 44, color = '#1f6f43', o = {}) {
  const e = el('div', 'tx' + (o.show ? '' : ' hid') + (o.cls ? ' ' + o.cls : ''), { left: x + 'px', top: y + 'px', fontSize: size + 'px', color, zIndex: o.z || 20 });
  e.innerHTML = s; if (o.stroke) e.style.webkitTextStroke = o.stroke + 'px #fff'; return e;
}
function show(e, d = 0) { if (!e) return e; if (Array.isArray(e)) { e.forEach((x, i) => show(x, d + i * 250)); return e; } const v = e._v || 0; later(d, () => { if ((e._v || 0) === v) e.classList.remove('hid'); }); return e; }
function hide(e, d = 0) { if (!e) return; if (Array.isArray(e)) return e.forEach(x => hide(x, d)); e._v = (e._v || 0) + 1; later(d, () => e.classList.add('hid')); }
function gone(e, d = 0) { if (!e) return; if (Array.isArray(e)) return e.forEach(x => gone(x, d)); e._v = (e._v || 0) + 1; later(d, () => { e.classList.add('hid'); later(700, () => e.remove()); }); }
function lens(k, x, y, r, o = {}) {
  const e = el('div', 'lens' + (o.show ? '' : ' hid'), { left: (x - r) + 'px', top: (y - r) + 'px', width: 2 * r + 'px', height: 2 * r + 'px', zIndex: o.z || 8 });
  e.innerHTML = `<img src="${IMGS[k]}" style="object-position:${o.pos || 'center'}">`; return e;
}
function svg() { if (!SVGL) { SVGL = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); SVGL.setAttribute('class', 'lines'); SVGL.setAttribute('viewBox', '0 0 1600 900'); SVGL.style.zIndex = 15; stage.appendChild(SVGL); } return SVGL; }
function dline(x1, y1, x2, y2, c = '#ff7a00', d = 0) {
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', `M${x1} ${y1} L${x2} ${y2}`); p.setAttribute('stroke', c); p.setAttribute('stroke-width', 6); p.setAttribute('fill', 'none'); p.setAttribute('stroke-linecap', 'round');
  p.style.opacity = 0; p.style.transition = 'opacity .5s'; svg().appendChild(p);
  const c2 = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c2.setAttribute('cx', x2); c2.setAttribute('cy', y2); c2.setAttribute('r', 10); c2.setAttribute('fill', c); c2.style.opacity = 0; c2.style.transition = 'opacity .5s'; svg().appendChild(c2);
  later(d, () => { p.style.opacity = 1; c2.style.opacity = 1; }); return [p, c2];
}
// label with dashed pointer from text to a point on sprite
function tag(s, tx_, ty, px, py, c = '#e8590c', d = 0, size = 42) { const t = tx(s, tx_, ty, size, c); show(t, d); dline(tx_ + (px > tx_ ? 1 : -1) * Math.min(Math.abs(px - tx_), 20), ty + 26, px, py, c, d); return t; }
function ring(x, y, r, d = 0) { const e = el('div', 'ring', { left: x + 'px', top: y + 'px', width: 2 * r + 'px', height: 2 * r + 'px', opacity: 0, zIndex: 18 }); later(d, () => e.style.opacity = 1); return e; }
// frame flipping
function frames(e, ks, ms) { TICK.push(t => setK(e, ks[Math.floor(t * 1000 / ms) % ks.length])); }
function bob(e, amp = 10, sp_ = 2, ph = 0) { e.style.transition = 'opacity .6s,filter .6s'; TICK.push(t => { e.style.translate = `0 ${Math.sin(t * sp_ + ph) * amp}px`; }); }
// move horizontally across, looping
function cross(e, x0, x1, dur, o = {}) {
  e.style.transition = 'opacity .6s,filter .6s'; const st = performance.now() / 1000 + (o.delay || 0);
  TICK.push(t => { let p = (t - st) / dur; if (p < 0) p = 0; if (!o.once) p = p % 1; else p = Math.min(p, 1);
    const x = x0 + (x1 - x0) * p; let y = 0;
    if (o.hop) y = -Math.abs(Math.sin(p * Math.PI * o.hop)) * (o.hopH || 90);
    if (o.wave) y = Math.sin(t * (o.waveS || 3)) * o.wave;
    e.style.translate = `${x - e._x}px ${y}px`; if (o.rot) e.style.rotate = Math.sin(t * 4) * o.rot + 'deg'; });
}
function wiggle(e, deg = 4, s = 6) { e.style.transition = 'opacity .6s'; TICK.push(t => { e.style.rotate = Math.sin(t * s) * deg + 'deg'; }); }
function rain(n = 40) { for (let i = 0; i < n; i++) { el('div', 'drop', { left: Math.random() * 1600 + 'px', top: '-60px', animationDelay: (-Math.random()) + 's', animationDuration: (0.5 + Math.random() * 0.4) + 's', zIndex: 25 }); } }
function confetti(n = 60) { const cs = ['#ff6b6b', '#ffd43b', '#51cf66', '#339af0', '#cc5de8', '#ff922b']; for (let i = 0; i < n; i++) el('div', 'conf', { left: Math.random() * 1600 + 'px', top: '-40px', background: pick(cs), animationDelay: (-Math.random() * 2.6) + 's', zIndex: 30 }); }
function title(i, y = 70) { const t = tx(DATA[i].t[EN ? 1 : 0], 800, y, EN ? 56 : 60, '#1f6f43', { show: true, cls: 'ttl' }); t.style.fontSize = (EN ? 56 : 60) + 'px'; return t; }
const C = { g: '#1f8a4c', o: '#e8590c', b: '#1971c2', p: '#9c36b5', r: '#e03131', br: '#8a5a12' };
