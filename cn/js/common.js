/* DINO百科520 共用：储存、学习进度、化石收集 */
(function (g) {
  'use strict';
  // 公司 App 内有 ScienceStorage；一般浏览器用 localStorage
  const store = g.ScienceStorage || (function () {
    try { const k = '__t'; localStorage.setItem(k, 1); localStorage.removeItem(k); return localStorage; } catch (e) { }
    const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; } };
  })();
  g.ScienceStorage = store;

  const GRADES = [
    { key: 'low', label: '低年级', sub: '1-2 年级', emoji: '🥚' },
    { key: 'mid', label: '中年级', sub: '3-4 年级', emoji: '🦕' },
    { key: 'high', label: '高年级', sub: '5-6 年级', emoji: '🦖' },
    { key: 'jh', label: '初中', sub: '7-9 年级', emoji: '🔬' }
  ];
  const PKEY = 'dino520_progress';
  // 化石规则（作业手册）：第一只恐龙 3 块，之后每 5 块一只
  const FIRST = 3, EACH = 5;
  // 闯关测验 10 题答对几题算过关
  const PASS = 7;

  function get() { try { return JSON.parse(store.getItem(PKEY)) || {}; } catch (e) { return {}; } }
  function set(p) { try { store.setItem(PKEY, JSON.stringify(p)); } catch (e) { } }
  function lesson(id) { const p = get(); return (p.lessons && p.lessons[id]) || {}; }

  /* 更新一课的进度；回传 true 表示这次刚拿到化石 */
  function update(id, grade, patch) {
    const p = get(); p.lessons = p.lessons || {};
    const L = p.lessons[id] = Object.assign({ grade }, p.lessons[id] || {});
    if (patch.video) L.video = true;
    if (patch.quiz != null) L.quizBest = Math.max(L.quizBest || 0, patch.quiz);
    L.last = Date.now();
    let fresh = false;
    if (!L.fossil && L.video && (L.quizBest || 0) >= PASS) { L.fossil = Date.now(); L.grade = grade; fresh = true; }
    set(p); return fresh;
  }

  function fossils(grade) {
    const ls = get().lessons || {};
    return Object.keys(ls).filter(k => ls[k].fossil && (!grade || ls[k].grade === grade)).length;
  }
  /* n 块化石 → { dinos 已拼好几只, have 下一只已有几块, need 下一只要几块 } */
  function dinoProgress(n) {
    if (n < FIRST) return { dinos: 0, have: n, need: FIRST };
    const r = n - FIRST; return { dinos: 1 + Math.floor(r / EACH), have: r % EACH, need: EACH };
  }

  g.Dino = {
    GRADES, PASS, FIRST, EACH, store,
    gradeOf: k => GRADES.find(x => x.key === k),
    getGrade: () => get().grade || null,
    setGrade: k => { const p = get(); p.grade = k; set(p); },
    lesson, update, fossils, dinoProgress,
    reset: () => store.removeItem(PKEY)
  };
})(window);
