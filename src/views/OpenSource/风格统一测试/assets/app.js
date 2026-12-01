/* 开源模块原型 · 公共脚本（主题切换、项目卡渲染） */
(function () {
  var KEY = 'scutwiki-theme';
  var root = document.documentElement;

  function apply(t) {
    root.setAttribute('data-theme', t);
  }

  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) { saved = null; }

  /* 没有存过的偏好时，沿用 HTML 上写的 data-theme（默认 dark） */
  var initial = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  apply(saved === 'light' || saved === 'dark' ? saved : initial);

  function toggle() {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    apply(next);
    try { localStorage.setItem(KEY, next); } catch (e) {}
  }

  document.addEventListener('click', function (ev) {
    var btn = ev.target.closest('[data-theme-toggle]');
    if (!btn) return;
    toggle();
  });

  /* ---------- 图标 ---------- */
  var STAR = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3.6l2.6 5.3 5.9.9-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.8l5.9-.9z"/></svg>';
  var EYE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M2.2 12S5.7 6.2 12 6.2 21.8 12 21.8 12 18.3 17.8 12 17.8 2.2 12 2.2 12z"/><circle cx="12" cy="12" r="2.8" fill="currentColor" stroke="none"/></svg>';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  var D = window.OS_DATA || {};

  function fmt(n) {
    return D.fmt ? D.fmt(n) : String(n);
  }

  function card(p, i) {
    var no = (i < 9 ? '0' : '') + (i + 1);
    return '' +
      '<a class="os-card" href="project.html?name=' + encodeURIComponent(p.name) + '">' +
        '<div class="os-cover tone-' + p.tone + '">' +
          '<span class="os-glyph">' + esc(p.glyph) + '</span>' +
          '<span class="os-no">' + no + '</span>' +
          '<span class="os-stats">' +
            '<span class="stat">' + STAR + fmt(p.stars) + '</span>' +
            '<span class="sep"></span>' +
            '<span class="stat">' + EYE + fmt(p.visits) + '</span>' +
          '</span>' +
        '</div>' +
        '<h3>' + esc(p.name) + '</h3>' +
        '<div class="os-card-meta"><span class="os-up">UP</span>' + esc(p.author) +
          '<span class="os-card-date">' + esc(p.date) + '</span></div>' +
      '</a>';
  }

  window.OS = {
    fmt: fmt,
    esc: esc,
    card: card,
    star: STAR,
    eye: EYE
  };
})();
