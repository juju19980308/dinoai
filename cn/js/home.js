/* DINO百科520 首页：选年级 → 依领域列出主题；已上线的课可以点进播放器 */
'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const FIELD_ICON = {
  '前沿科技与数字素养': '🤖', '生活饮食与日常科学': '🍳', '家庭关系、情绪与自我探索': '💗', '财商教育与经济常识': '💰',
  '公民素养、法律与全球议题': '🌏', '职人探索与美学设计': '🎨', '自然科学与宇宙探索': '🪐', '生物奥秘与生态演化': '🦎'
};
const S = { topics: [], fields: [], ready: {}, grade: null, field: 'all', q: '', only: false };

function loadScript(src) { return new Promise(ok => { const s = document.createElement('script'); s.src = src; s.onload = s.onerror = () => ok(); document.body.appendChild(s); }); }
async function getJSON(u) { try { const r = await fetch(u, { cache: 'no-cache' }); return r.ok ? r.json() : null; } catch (e) { return null; } }

async function boot() {
  const http = location.protocol.startsWith('http');
  let [tp, idx] = http ? await Promise.all([getJSON('data/topics.json'), getJSON('lessons/index.json')]) : [null, null];
  // 直接双击文件（file://）时改读 .js 版本
  if (!tp) { await loadScript('data/topics.js'); tp = window.__TOPICS; }
  if (!idx) { await loadScript('lessons/index.js'); idx = window.__LESSON_INDEX; }
  S.topics = (tp && tp.topics) || []; S.fields = (tp && tp.fields) || [];
  ((idx && idx.lessons) || []).forEach(l => { S.ready[l.id] = l; });
  // 不在主题总表里的课（例如示范课）也列出来
  Object.values(S.ready).forEach(l => { if (!S.topics.some(t => t.id === l.id)) S.topics.push({ id: l.id, field: '示范与测试', title: l.title || l.id, grade: 'all', gradeLabel: '示范', demo: true }); });
  if (S.topics.some(t => t.demo) && !S.fields.includes('示范与测试')) S.fields.push('示范与测试');
  // 英文版：只列出已经有英文版的课，标题用英文
  if (window.SITE_LANG === 'en') { S.topics = S.topics.filter(t => S.ready[t.id]); S.topics.forEach(t => { const r = S.ready[t.id]; if (r.title_en) t.title = r.title_en; }); }
  $('#nTopics').textContent = S.topics.filter(t => !t.demo).length; $('#nReady').textContent = Object.keys(S.ready).length;
  S.grade = Dino.getGrade();
  $('#gradeOpts').innerHTML = Dino.GRADES.map(g => `<button data-g="${g.key}"><span class="ge">${g.emoji}</span><b>${g.label}</b><small>${g.sub}</small></button>`).join('');
  $$('#gradeOpts button').forEach(b => b.onclick = () => { Dino.setGrade(b.dataset.g); S.grade = b.dataset.g; $('#gradePick').hidden = true; render(); });
  $('#gradeBtn').onclick = () => { $('#gradePick').hidden = false; };
  $('#q').oninput = e => { S.q = e.target.value.trim(); renderList(); };
  $('#onlyReady').onchange = e => { S.only = e.target.checked; renderList(); };
  if (!S.grade) $('#gradePick').hidden = false; else render();
  if (!S.grade) { S.grade = 'low'; render(); }
}

function render() {
  const g = Dino.gradeOf(S.grade);
  $('#gradeBtn').innerHTML = g ? `${g.emoji} ${g.label} ▾` : '选年级 ▾';
  $('#gradeTabs').innerHTML = [...Dino.GRADES.map(x => [x.key, `${x.emoji} ${x.label}`]), ['all', '📚 全部']].map(([k, n]) => `<button data-g="${k}" class="${S.grade === k ? 'on' : ''}">${n}<small>${countOf(k)}</small></button>`).join('');
  $$('#gradeTabs button').forEach(b => b.onclick = () => { S.grade = b.dataset.g; if (b.dataset.g !== 'all') Dino.setGrade(b.dataset.g); S.field = 'all'; render(); });
  renderFossil(); renderList();
}
function countOf(k) { return S.topics.filter(t => !t.demo && (k === 'all' || t.grade === k)).length; }

function renderFossil() {
  const g = Dino.gradeOf(S.grade) || Dino.gradeOf(Dino.getGrade() || 'low');
  const n = Dino.fossils(g.key), d = Dino.dinoProgress(n);
  const bones = [...Array(d.need)].map((_, i) => `<span class="bone ${i < d.have ? 'got' : ''}">🦴</span>`).join('');
  $('#fossilBar').innerHTML = `<div class="fb-l"><b>${g.emoji} ${g.label}化石图鉴</b><span>已收集 ${n} 块化石・拼好 ${d.dinos} 只恐龙</span></div>
   <div class="fb-m">${bones}<span class="fb-next">再 ${d.need - d.have} 块拼出第 ${d.dinos + 1} 只</span></div>
   <button class="fb-btn" id="atlasBtn">打开图鉴</button>`;
  $('#atlasBtn').onclick = openAtlas;
}

function openAtlas() {
  $('#atlasBody').innerHTML = Dino.GRADES.map(g => {
    const n = Dino.fossils(g.key), d = Dino.dinoProgress(n);
    const slots = Math.max(d.dinos + 1, 4);
    return `<div class="atlas-g"><h3>${g.emoji} ${g.label}　<small>${n} 块化石</small></h3><div class="atlas-row">` +
      [...Array(slots)].map((_, i) => i < d.dinos ? `<div class="dino got"><span>🦕</span><b>第 ${i + 1} 只</b><small>恐龙小教室即将开放</small></div>`
        : i === d.dinos ? `<div class="dino next"><span>❔</span><b>拼拼看</b><small>${d.have} / ${d.need} 块</small></div>`
          : `<div class="dino"><span>🔒</span><b>？？？</b></div>`).join('') + `</div></div>`;
  }).join('') + `<p class="muted">各年级的恐龙名单定案后，这里会换成真正的恐龙图片与「恐龙小教室」。</p>`;
  $('#atlas').hidden = false;
}

function match(t) {
  if (S.grade !== 'all' && t.grade !== S.grade && !t.demo) return false;
  if (S.field !== 'all' && t.field !== S.field) return false;
  if (S.only && !S.ready[t.id]) return false;
  if (S.q && !(t.title.includes(S.q) || t.id === S.q || t.field.includes(S.q))) return false;
  return true;
}

function renderList() {
  const inGrade = S.topics.filter(t => S.grade === 'all' || t.grade === S.grade || t.demo);
  const fields = S.fields.filter(f => inGrade.some(t => t.field === f));
  $('#fieldChips').innerHTML = [['all', '全部领域']].concat(fields.map(f => [f, (FIELD_ICON[f] || '🧪') + ' ' + f])).map(([k, n]) => `<button data-f="${esc(k)}" class="${S.field === k ? 'on' : ''}">${esc(n)}</button>`).join('');
  $$('#fieldChips button').forEach(b => b.onclick = () => { S.field = b.dataset.f; renderList(); });
  const list = S.topics.filter(match);
  // 已上线的排前面
  const byField = {}; list.forEach(t => (byField[t.field] = byField[t.field] || []).push(t));
  const order = S.fields.filter(f => byField[f]);
  $('#list').innerHTML = order.map(f => {
    const ts = byField[f].sort((a, b) => (S.ready[b.id] ? 1 : 0) - (S.ready[a.id] ? 1 : 0) || a.id.localeCompare(b.id, 'en', { numeric: true }));
    const nr = ts.filter(t => S.ready[t.id]).length;
    return `<section class="field"><h2>${FIELD_ICON[f] || '🧪'} ${esc(f)} <small>${ts.length} 个主题${nr ? `・${nr} 课可以上` : ''}</small></h2><div class="grid">` + ts.map(card).join('') + `</div></section>`;
  }).join('');
  $('#empty').hidden = list.length > 0;
}

function card(t) {
  const ready = S.ready[t.id], p = Dino.lesson(t.id);
  const st = p.fossil ? '<span class="st done">🦴 完成</span>' : ready ? (p.video || p.quizBest ? '<span class="st go">继续上课</span>' : '<span class="st go">▶ 开始上课</span>') : '<span class="st soon">制作中</span>';
  const gl = S.grade === 'all' && !t.demo ? `<span class="gl">${esc(t.gradeLabel)}</span>` : '';
  const inner = `<div class="cid">${esc(t.id)}${t.family ? ' <span title="亲子共看">👨‍👩‍👧</span>' : ''}${gl}</div><div class="ct">${esc(t.title)}</div>${st}`;
  return ready ? `<a class="tc ready" href="player.html#${encodeURIComponent(t.id)}">${inner}</a>` : `<div class="tc">${inner}</div>`;
}

boot();
