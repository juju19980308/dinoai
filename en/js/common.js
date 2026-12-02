/* DINO百科520 共用：儲存、學習進度、化石收集 */
(function (g) {
  'use strict';
  // 公司 App 內有 ScienceStorage；一般瀏覽器用 localStorage
  const store = g.ScienceStorage || (function () {
    try { const k = '__t'; localStorage.setItem(k, 1); localStorage.removeItem(k); return localStorage; } catch (e) { }
    const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; } };
  })();
  g.ScienceStorage = store;

  const GRADES = [
    { key: 'low', label: 'Lower', sub: 'Grades 1-2', emoji: '🥚' },
    { key: 'mid', label: 'Middle', sub: 'Grades 3-4', emoji: '🦕' },
    { key: 'high', label: 'Upper', sub: 'Grades 5-6', emoji: '🦖' },
    { key: 'jh', label: 'Junior High', sub: 'Grades 7-9', emoji: '🔬' }
  ];
  const PKEY = 'dino520_progress';
  // 化石規則（作業手冊）：第一隻恐龍 3 塊，之後每 5 塊一隻
  const FIRST = 3, EACH = 5;
  // 闖關測驗 10 題答對幾題算過關
  const PASS = 7;

  function get() { try { return JSON.parse(store.getItem(PKEY)) || {}; } catch (e) { return {}; } }
  function set(p) { try { store.setItem(PKEY, JSON.stringify(p)); } catch (e) { } }
  function lesson(id) { const p = get(); return (p.lessons && p.lessons[id]) || {}; }

  /* 更新一課的進度；回傳 true 表示這次剛拿到化石 */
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
  /* n 塊化石 → { dinos 已拼好幾隻, have 下一隻已有幾塊, need 下一隻要幾塊 } */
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
