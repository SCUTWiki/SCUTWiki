/* 静态原型交互：项目渲染 / 记录切换 / 分类 / 排序 / 搜索 */

const CATS = ["建模", "程序", "数据", "其他"];

const PROJECTS = [
  { name: "SCUT 课程表导出", author: "lin", cat: "程序", stars: 12500, visits: 8400, date: "2026-01-10", tone: "blue", glyph: "{ }" },
  { name: "校园地图 API", author: "maple", cat: "数据", stars: 9800, visits: 6200, date: "2026-01-08", tone: "violet", glyph: "◎" },
  { name: "宿舍网络一键配置", author: "wifi_5g", cat: "程序", stars: 8600, visits: 5100, date: "2025-12-28", tone: "mint", glyph: "$" },
  { name: "五山校区 3D 建模", author: "poly", cat: "建模", stars: 7200, visits: 4400, date: "2025-12-20", tone: "amber", glyph: "△" },
  { name: "选课冲突检测脚本", author: "kira", cat: "程序", stars: 6900, visits: 5800, date: "2025-12-12", tone: "slate", glyph: "<>" },
  { name: "图书馆座位热力图", author: "heat", cat: "数据", stars: 6100, visits: 3900, date: "2025-12-02", tone: "rose", glyph: "▤" },
  { name: "社团招新信息聚合", author: "clubhub", cat: "数据", stars: 5400, visits: 2800, date: "2025-11-25", tone: "blue", glyph: "⊞" },
  { name: "校历 ICS 订阅", author: "cal", cat: "程序", stars: 4800, visits: 3100, date: "2025-11-18", tone: "violet", glyph: "↻" },
  { name: "实验室设备预约看板", author: "lab_ops", cat: "建模", stars: 4100, visits: 2200, date: "2025-11-10", tone: "mint", glyph: "▦" },
  { name: "二手交易比价器", author: "second", cat: "数据", stars: 3700, visits: 1900, date: "2025-11-02", tone: "amber", glyph: "¥" },
  { name: "校园跑腿地图", author: "run", cat: "建模", stars: 3200, visits: 1500, date: "2025-10-26", tone: "slate", glyph: "◈" },
  { name: "开源项目徽章生成器", author: "badge", cat: "其他", stars: 2900, visits: 1200, date: "2025-10-20", tone: "rose", glyph: "★" },
];

const STAR_ICON =
  '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3.6l2.6 5.3 5.9.9-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.8l5.9-.9z"/></svg>';

const EYE_ICON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M2.2 12S5.7 6.2 12 6.2 21.8 12 21.8 12 18.3 17.8 12 17.8 2.2 12 2.2 12z"/><circle cx="12" cy="12" r="2.8" fill="currentColor" stroke="none"/></svg>';

function fmt(n) {
  if (n >= 10000) return (n / 1000).toFixed(1) + "k";
  if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, "") + "k";
  return String(n);
}

function cardHtml(p) {
  return [
    '<a class="card" data-name="' + p.name + '" href="detail.html?name=' + encodeURIComponent(p.name) + '">',
    '  <div class="card-cover g-' + p.tone + '">',
    '    <span class="glyph">' + p.glyph + "</span>",
    '    <span class="card-stars">',
    '      <span class="stat">' + STAR_ICON + fmt(p.stars) + "</span>",
    '      <span class="sep"></span>',
    '      <span class="stat">' + EYE_ICON + fmt(p.visits) + "</span>",
    "    </span>",
    "  </div>",
    "  <h3>" + p.name + "</h3>",
    '  <div class="card-author"><span class="up-badge">UP</span>' + p.author + '<span class="card-date">' + p.date + "</span></div>",
    "</a>",
  ].join("");
}

/* ---------------- 主页 ---------------- */

const homeCards = document.getElementById("homeCards");
if (homeCards) {
  const top3 = [...PROJECTS].sort((a, b) => b.stars - a.stars).slice(0, 3);
  homeCards.innerHTML = top3.map(cardHtml).join("");
}

const homeSearch = document.getElementById("homeSearch");
if (homeSearch) {
  homeSearch.form.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = homeSearch.value.trim();
    location.href = "projects.html" + (q ? "?q=" + encodeURIComponent(q) : "");
  });
}

/* ---------------- 访问 / 贡献记录（登录后可见，原型占位） ---------------- */

const railBtns = document.querySelectorAll(".rail-btn");
const viewHome = document.getElementById("viewHome");
const viewRecords = document.getElementById("viewRecords");

// 描边环状态机：匀速顺时针画圈；点击 / 选中后锁定整圈；离开、取消、切换时
// 从起点端以相同速度、相同方向（顺时针）擦除。可见段为 [start, progress]。
const RING_DURATION = 350; // 绕一整圈的毫秒数
const ringStates = new Map();

// 单选组：组内互斥，带 .is-active 的元素锁定整圈，其余擦除
const RING_SINGLE = [
  ".rail-nav .rail-btn",
  ".cat-list .cat-item",
];
// 瞬时组：只做悬停画圈 / 离开擦除，不锁定；记录按钮由其专属点击逻辑接管锁定
const RING_INSTANT = [
  ".back-btn",
  ".rail-home",
  ".rail-btn[data-view]",
];

function ringGeometry(el, path) {
  const w = el.clientWidth || 100;
  const h = el.clientHeight || 32;
  const r = Math.min(parseFloat(getComputedStyle(el).borderRadius) || 10, w / 2, h / 2);
  path.setAttribute(
    "d",
    [
      `M0 ${h / 2}`,
      `L0 ${h - r}`,
      `Q0 ${h} ${r} ${h}`,
      `L${w - r} ${h}`,
      `Q${w} ${h} ${w} ${h - r}`,
      `L${w} ${r}`,
      `Q${w} 0 ${w - r} 0`,
      `L${r} 0`,
      `Q0 0 0 ${r}`,
      `L0 ${h / 2} Z`,
    ].join(" ")
  );
  return path.getTotalLength();
}

function renderRing(inst) {
  const L = inst.len;
  const gap0 = inst.start * L;
  const seg = (inst.progress - inst.start) * L;
  inst.path.style.strokeDasharray = seg > 0.5 ? `0 ${gap0} ${seg} ${L}` : "none";
  inst.path.style.opacity = seg > 0.5 ? "1" : "0";
}

let ringRaf = null;
let ringLast = null;
function ringTick(ts) {
  if (ringLast == null) ringLast = ts;
  const dt = ts - ringLast;
  ringLast = ts;
  const speed = dt / RING_DURATION; // 每帧推进的圈数（匀速）
  let alive = false;
  ringStates.forEach((inst) => {
    if (inst.mode === "drawing") {
      inst.progress = Math.min(1, inst.progress + speed);
      if (inst.progress >= 1) inst.mode = inst.active ? "holding" : "shown";
      alive = true;
    } else if (inst.mode === "erasing") {
      inst.start = Math.min(inst.progress, inst.start + speed);
      if (inst.start >= inst.progress) {
        inst.mode = "idle";
        inst.progress = 0;
        inst.start = 0;
      }
      alive = true;
    }
    renderRing(inst);
  });
  if (alive) {
    ringRaf = requestAnimationFrame(ringTick);
  } else {
    ringRaf = null;
    ringLast = null;
  }
}
function ringKick() {
  if (ringRaf == null) ringRaf = requestAnimationFrame(ringTick);
}

function activateRing(el) {
  const inst = ringStates.get(el);
  if (!inst) return;
  inst.active = true;
  inst.progress = 1;
  inst.start = 0;
  inst.mode = "holding";
  renderRing(inst);
}

function deactivateRing(el) {
  const inst = ringStates.get(el);
  if (!inst) return;
  inst.active = false;
  if (inst.mode !== "idle" && inst.mode !== "erasing") inst.mode = "erasing";
  ringKick();
}

function ensureRing(el, group) {
  let inst = ringStates.get(el);
  if (!el.querySelector(".ring")) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "ring");
    svg.setAttribute("preserveAspectRatio", "none");
    svg.setAttribute("aria-hidden", "true");
    const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    svg.appendChild(p);
    el.appendChild(svg);
  }
  const svg = el.querySelector(".ring");
  const path = el.querySelector(".ring path");
  svg.setAttribute("viewBox", `0 0 ${el.clientWidth || 100} ${el.clientHeight || 32}`);

  if (inst) {
    inst.group = group || inst.group;
    inst.len = ringGeometry(el, path);
    return inst;
  }
  inst = {
    el,
    path,
    len: ringGeometry(el, path),
    progress: 0,
    start: 0,
    mode: "idle",
    active: false,
    group: group || null,
  };
  ringStates.set(el, inst);

  el.addEventListener("mouseenter", () => {
    if (inst.active) return;
    if (inst.mode === "erasing") inst.start = 0;
    inst.mode = "drawing";
    ringKick();
  });
  el.addEventListener("mouseleave", () => {
    if (inst.active) return;
    if (inst.mode === "drawing" || inst.mode === "shown") inst.mode = "erasing";
    ringKick();
  });

  if (group && el.classList.contains("is-active")) activateRing(el);
  return inst;
}

function mountRings(root = document) {
  RING_INSTANT.forEach((sel) => root.querySelectorAll(sel).forEach((el) => ensureRing(el, null)));
  RING_SINGLE.forEach((sel) => root.querySelectorAll(sel).forEach((el) => ensureRing(el, sel)));
}

// 按单选组同步：.is-active 锁定整圈，其余转擦除
function syncGroup(selector) {
  document.querySelectorAll(selector).forEach((el) => {
    if (el.classList.contains("is-active")) activateRing(el);
    else deactivateRing(el);
  });
}

mountRings();
window.addEventListener("resize", () => mountRings());

if (railBtns.length && viewHome && viewRecords) {
  railBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const wasActive = btn.classList.contains("is-active");
      railBtns.forEach((b) => {
        b.classList.remove("is-active");
        deactivateRing(b);
      });

      if (wasActive) {
        viewHome.hidden = false;
        viewRecords.hidden = true;
        return;
      }

      btn.classList.add("is-active");
      activateRing(btn);
      const isVisit = btn.dataset.view === "visits";
      document.getElementById("recordsTitle").textContent = isVisit ? "访问记录" : "贡献记录";
      viewRecords.querySelector(".crumbs").textContent = isVisit
        ? "登录账号后，这里会展示你最近浏览过的项目"
        : "登录账号后，这里会展示你参与过的开源项目";
      viewHome.hidden = true;
      viewRecords.hidden = false;
    });
  });

  const backBtn = document.getElementById("recordsBack");
  if (backBtn) {
    backBtn.addEventListener("click", () => {
      railBtns.forEach((b) => {
        b.classList.remove("is-active");
        deactivateRing(b);
      });
      viewHome.hidden = false;
      viewRecords.hidden = true;
    });
  }
}

/* ---------------- 列表页 ---------------- */

const projCards = document.getElementById("projCards");
if (projCards) {
  const catList = document.getElementById("catList");
  const tagList = document.getElementById("tagList");
  const catRail = document.getElementById("catRail");
  const catToggle = document.getElementById("catToggle");
  const projSearch = document.getElementById("projSearch");
  const searchForm = document.getElementById("projSearchForm");
  const resultEmpty = document.getElementById("resultEmpty");
  const sortDir = document.getElementById("sortDir");
  const sortSelect = document.getElementById("sortSelect");

  const state = {
    cat: "全部",
    q: new URLSearchParams(location.search).get("q") || "",
    sort: "date",
    desc: true,
  };
  projSearch.value = state.q;

  const categories = ["全部", ...CATS];

  function renderControls() {
    catList.innerHTML = categories
      .slice(1)
      .map(
        (c) =>
          '<button type="button" class="cat-item' +
          (state.cat === c ? " is-active" : "") +
          '" data-cat="' +
          c +
          '">' +
          c +
          "</button>",
      )
      .join("");

    tagList.innerHTML = categories
      .map(
        (c) =>
          '<button type="button" class="tag' +
          (state.cat === c ? " is-active" : "") +
          '" data-cat="' +
          c +
          '">' +
          c +
          "</button>",
      )
      .join("");

    if (sortSelect) sortSelect.value = state.sort;
    sortDir.classList.toggle("is-desc", state.desc);

    mountRings(catList);
  }

  function sortByState(list) {
    list.sort((a, b) => {
      const k = state.sort;
      const va = k === "date" ? a.date : a[k];
      const vb = k === "date" ? b.date : b[k];
      if (va < vb) return state.desc ? 1 : -1;
      if (va > vb) return state.desc ? -1 : 1;
      return 0;
    });
  }

  /* 归一化：转小写、去掉空白，消除大小写 / 空格差异 */
  function normText(s) {
    return String(s || "").toLowerCase().replace(/\s+/g, "");
  }

  /* 子序列匹配：搜索词的字符按顺序出现在目标串中即可，允许中间隔字符 */
  function isSubsequence(short, long) {
    if (!short) return false;
    let i = 0;
    for (const ch of long) {
      if (ch === short[i]) i++;
      if (i === short.length) return true;
    }
    return i === short.length;
  }

  /* 相关度打分：命中越靠前、越贴近名称，分数越高；不匹配返回 -1 */
  function scoreProject(p, q) {
    const name = normText(p.name);
    const author = normText(p.author);
    const cat = normText(p.cat);
    if (name === q) return 100;
    if (name.startsWith(q)) return 80;
    if (name.includes(q)) return 60;
    if (author === q) return 50;
    if (author.includes(q)) return 40;
    if (cat.includes(q)) return 30;
    if (isSubsequence(q, name)) return 15;
    if (isSubsequence(q, author)) return 10;
    return -1;
  }

  function renderList() {
    const q = normText(state.q);
    let list = PROJECTS.filter((p) => state.cat === "全部" || p.cat === state.cat);

    if (q) {
      list = list
        .map((p) => ({ p, score: scoreProject(p, q) }))
        .filter((x) => x.score >= 0)
        .sort((a, b) => b.score - a.score || b.p.stars - a.p.stars)
        .map((x) => x.p);
    } else {
      sortByState(list);
    }

    projCards.innerHTML = list.map(cardHtml).join("");
    resultEmpty.hidden = list.length > 0;
  }

  function selectCat(cat) {
    state.cat = cat;
    renderControls();
    renderList();
  }

  catList.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-cat]");
    if (btn) selectCat(btn.dataset.cat);
  });

  tagList.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-cat]");
    if (btn) selectCat(btn.dataset.cat);
  });

  catToggle.addEventListener("click", () => {
    const collapsed = catRail.classList.toggle("is-collapsed");
    catToggle.setAttribute("aria-expanded", String(!collapsed));
  });

  if (sortSelect) {
    sortSelect.addEventListener("change", () => {
      state.sort = sortSelect.value;
      renderControls();
      renderList();
    });
  }

  sortDir.addEventListener("click", () => {
    state.desc = !state.desc;
    renderControls();
    renderList();
  });

  let searchTimer = null;
  projSearch.addEventListener("input", () => {
    state.q = projSearch.value;
    clearTimeout(searchTimer);
    searchTimer = setTimeout(renderList, 150);
  });

  searchForm.addEventListener("submit", (e) => e.preventDefault());

  renderControls();
  renderList();
}

/* 截图 / 演示用：#open 直接把门摆在打开状态 */
if (location.hash === "#open") {
  document.documentElement.classList.add("demo");
  document.querySelectorAll(".door").forEach((el) => el.classList.add("is-open"));
  document.querySelectorAll(".door-link").forEach((el) => el.classList.add("is-open"));
}

/* ---------------- 床头灯拉绳：浅色 / 深色 ---------------- */

const themeToggle = document.getElementById("themeToggle");

if (themeToggle) {
  const applyTheme = (mode) => {
    document.documentElement.dataset.theme = mode;
    themeToggle.setAttribute(
      "aria-label",
      mode === "dark" ? "切换到浅色模式" : "切换到深色模式",
    );
  };

  applyTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");

  themeToggle.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(next);
    try {
      localStorage.setItem("os-theme", next);
    } catch (e) {}

    themeToggle.classList.remove("is-pulling");
    void themeToggle.offsetWidth;
    themeToggle.classList.add("is-pulling");
    window.setTimeout(() => themeToggle.classList.remove("is-pulling"), 1000);
  });
}

if (location.hash === "#records") {
  const btn = document.querySelector('.rail-btn[data-view="visits"]');
  if (btn) btn.click();
}

/* ================= 提交项目页：封面预设选择 ================= */

const COVER_TONES = [
  { key: "blue", name: "蔚蓝" },
  { key: "mint", name: "青碧" },
  { key: "violet", name: "黛紫" },
  { key: "amber", name: "橙黄" },
  { key: "rose", name: "玫红" },
  { key: "slate", name: "岩灰" },
];

const COVER_GLYPHS = ["{ }", "<>", "◎", "△", "$", "★", "▤", "⊞"];

const coverGrid = document.getElementById("coverGrid");
if (coverGrid) {
  const toneFilters = document.getElementById("toneFilters");
  const glyphFilters = document.getElementById("glyphFilters");
  const coverState = { tone: "全部", glyph: "全部", selected: null };

  function renderFilters() {
    toneFilters.innerHTML = ["全部", ...COVER_TONES.map((t) => t.name)]
      .map((name, i) => {
        const key = i === 0 ? "全部" : COVER_TONES[i - 1].key;
        return (
          '<button type="button" class="tag' + (coverState.tone === key ? " is-active" : "") + '" data-tone="' + key + '">' + name + "</button>"
        );
      })
      .join("");

    glyphFilters.innerHTML = ["全部", ...COVER_GLYPHS]
      .map((g) => {
        const key = g === "全部" ? "全部" : g;
        return (
          '<button type="button" class="tag' + (coverState.glyph === key ? " is-active" : "") + '" data-glyph="' + key + '">' + g + "</button>"
        );
      })
      .join("");

    mountRings(toneFilters);
    mountRings(glyphFilters);
  }

  function renderGrid() {
    const tones = coverState.tone === "全部" ? COVER_TONES.map((t) => t.key) : [coverState.tone];
    const glyphs = coverState.glyph === "全部" ? COVER_GLYPHS : [coverState.glyph];

    coverGrid.innerHTML = tones
      .flatMap((tone) =>
        glyphs.map((glyph) => {
          const active =
            coverState.selected && coverState.selected.tone === tone && coverState.selected.glyph === glyph;
          return (
            '<div class="cover-cell g-' + tone + (active ? " is-active" : "") + '" data-tone="' + tone + '" data-glyph="' + glyph + '">' +
            '<span class="glyph">' + glyph + "</span></div>"
          );
        }),
      )
      .join("");
  }

  toneFilters.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-tone]");
    if (!btn) return;
    coverState.tone = btn.dataset.tone;
    renderFilters();
    renderGrid();
  });

  glyphFilters.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-glyph]");
    if (!btn) return;
    coverState.glyph = btn.dataset.glyph;
    renderFilters();
    renderGrid();
  });

  coverGrid.addEventListener("click", (e) => {
    const cell = e.target.closest(".cover-cell");
    if (!cell) return;
    coverState.selected = { tone: cell.dataset.tone, glyph: cell.dataset.glyph };
    renderGrid();
  });

  /* 上传 / 预设 选项卡 */
  const coverTabs = document.querySelectorAll(".cover-tab");
  const panePreset = document.getElementById("panePreset");
  const paneUpload = document.getElementById("paneUpload");
  coverTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      coverTabs.forEach((t) => t.classList.remove("is-active"));
      tab.classList.add("is-active");
      const isPreset = tab.dataset.cover === "preset";
      panePreset.hidden = !isPreset;
      paneUpload.hidden = isPreset;
      mountRings(); // 面板显隐后刷新隐藏控件的描边几何
    });
  });

  renderFilters();
  renderGrid();
}

/* ---------------- 提交项目页：提交演示 ---------------- */

const postForm = document.getElementById("postForm");
if (postForm) {
  postForm.addEventListener("submit", (e) => {
    e.preventDefault();
    postForm.hidden = true;
    document.getElementById("submitSuccess").hidden = false;
  });
}

/* ================= 我的投稿页：贡献记录 + 进度 ================= */

const MY_POSTS = [
  {
    id: 1,
    name: "基于 STM32 的环境监测站",
    cat: "硬件 / 固件",
    date: "2026-11-25",
    tone: "blue",
    glyph: "△",
    status: "reviewing",
    steps: [
      { state: "done", title: "投稿已提交", desc: "2026-11-25 14:32 · 进入审核队列" },
      { state: "done", title: "编辑部初审", desc: "仓库可访问、许可证 MIT、README 完整，内容无违规" },
      { state: "current", title: "等待作者补充材料", note: "缺少运行效果截图；一句话简介未说明适用人群。请在 7 天内补充后重新提交复审。" },
      { state: "pending", title: "复审", desc: "材料补充完成后进入复审队列" },
      { state: "pending", title: "收录上线", desc: "复审通过后展示在项目列表中" },
    ],
  },
  {
    id: 2,
    name: "课程表导出脚本",
    cat: "程序",
    date: "2026-11-18",
    tone: "mint",
    glyph: "{ }",
    status: "listed",
    steps: [
      { state: "done", title: "投稿已提交", desc: "2026-11-18 10:05" },
      { state: "done", title: "编辑部初审", desc: "通过" },
      { state: "done", title: "复审", desc: "材料齐全，复核通过" },
      { state: "done", title: "收录上线", desc: "2026-11-20 已展示在项目列表" },
    ],
  },
  {
    id: 3,
    name: "实验室设备预约看板",
    cat: "建模",
    date: "2026-11-06",
    tone: "violet",
    glyph: "▤",
    status: "pending",
    steps: [
      { state: "done", title: "投稿已提交", desc: "2026-11-06 16:48" },
      { state: "current", title: "待审核", desc: "已进入队列，等待编辑处理" },
      { state: "pending", title: "复审", desc: "" },
      { state: "pending", title: "收录上线", desc: "" },
    ],
  },
  {
    id: 4,
    name: "校园地图 API",
    cat: "数据",
    date: "2026-10-29",
    tone: "rose",
    glyph: "◎",
    status: "rejected",
    steps: [
      { state: "done", title: "投稿已提交", desc: "2026-10-29 09:20" },
      { state: "denied", title: "未通过 · 已驳回", note: "仓库未声明开源许可证，且接口文档缺失。补充 LICENSE 与使用说明后可重新投稿。" },
    ],
  },
];

const POST_STATUS = {
  pending: { label: "待审核", cls: "status-pending" },
  reviewing: { label: "修改中", cls: "status-reviewing" },
  listed: { label: "已收录", cls: "status-listed" },
  rejected: { label: "已驳回", cls: "status-rejected" },
};

const TL_DOT = { done: "✓", current: "!", pending: "○", denied: "✕" };

const postsList = document.getElementById("postsList");
const postsDetail = document.getElementById("postsDetail");
if (postsList && postsDetail) {
  let activeId = MY_POSTS[0].id;

  function renderList() {
    postsList.innerHTML = MY_POSTS.map((p) => {
      const st = POST_STATUS[p.status];
      return (
        '<div class="post-item' + (p.id === activeId ? " is-active" : "") + '" data-id="' + p.id + '">' +
        '<div class="post-thumb g-' + p.tone + '">' + p.glyph + "</div>" +
        '<div class="post-body">' +
        "<h3>" + p.name + "</h3>" +
        '<div class="post-meta"><span>' + p.cat + "</span><span>·</span><span>" + p.date + "</span></div>" +
        '<span class="post-status ' + st.cls + '">' + st.label + "</span>" +
        "</div></div>"
      );
    }).join("");
  }

  function renderDetail() {
    const p = MY_POSTS.find((x) => x.id === activeId);
    const st = POST_STATUS[p.status];
    const steps = p.steps
      .map((s) => {
        const note = s.note ? '<div class="tl-note">' + s.note + "</div>" : "";
        return (
          '<div class="tl-item ' + s.state + '">' +
          '<div class="tl-dot">' + TL_DOT[s.state] + "</div>" +
          '<div class="tl-body"><h4>' + s.title + "</h4>" +
          (s.desc ? "<p>" + s.desc + "</p>" : "") + note +
          "</div></div>"
        );
      })
      .join("");

    postsDetail.innerHTML =
      "<h3>" + p.name + "</h3>" +
      '<p class="detail-sub">' + p.cat + " · 投稿于 " + p.date +
      ' <span class="post-status ' + st.cls + '">' + st.label + "</span></p>" +
      '<div class="timeline">' + steps + "</div>";
  }

  postsList.addEventListener("click", (e) => {
    const item = e.target.closest(".post-item");
    if (!item) return;
    activeId = Number(item.dataset.id);
    renderList();
    renderDetail();
  });

  renderList();
  renderDetail();
}

/* ================= 项目详情页 ================= */

const PROJECT_DETAILS = {
  "SCUT 课程表导出": {
    brief: "把教务系统课表一键导出为 ICS 日历文件，可导入手机 / 电脑日历，不再手动抄课表。",
    images: [
      { tone: "blue", glyph: "{ }", label: "课表导出界面" },
      { tone: "mint", glyph: "▤", label: "日历导入效果" },
    ],
    desc: "本项目面向华南理工大学学生，解决每学期手动录入课表到日历的麻烦。装上浏览器扩展后，在教务系统课表页点一下即可导出 ICS 文件，支持按周次、节次解析课程，并识别单双周课程。\n\n主要功能：一键抓取当前学期课表；导出标准 ICS 日历文件；课程地点、教师信息一并带入；后续计划支持课表分享链接与考试安排同步。",
    license: "MIT",
    updated: "2026-01-10",
  },
};

const detailPage = document.getElementById("detailPage");
if (detailPage) {
  const detailBody = document.getElementById("detailBody");
  const detailEmpty = document.getElementById("detailEmpty");
  const name = new URLSearchParams(location.search).get("name");
  const proj = PROJECTS.find((p) => p.name === name);

  const backBtn = document.getElementById("detailBack");
  if (backBtn) {
    backBtn.addEventListener("click", () => {
      if (history.length > 1) history.back();
      else location.href = "projects.html";
    });
  }

  if (!proj) {
    detailEmpty.hidden = false;
    detailBody.hidden = true;
  } else {
    const d = PROJECT_DETAILS[proj.name] || {};

    document.getElementById("dName").textContent = proj.name;
    document.getElementById("dStats").innerHTML =
      '<span class="stat">' + STAR_ICON + fmt(proj.stars) + "</span>" +
      '<span class="stat">' + EYE_ICON + fmt(proj.visits) + "</span>" +
      '<span class="stat-date">发布于 ' + proj.date + "</span>";

    const avatar = document.getElementById("dAvatar");
    avatar.className = "avatar g-" + proj.tone;
    avatar.textContent = proj.author.charAt(0).toUpperCase();
    document.getElementById("dAuthor").textContent = proj.author;
    document.getElementById("dBrief").textContent = d.brief || "来自本校的开源项目，欢迎打开仓库了解详情。";

    const gallerySection = document.getElementById("dGallerySection");
    if (d.images && d.images.length) {
      gallerySection.hidden = false;
      document.getElementById("dImages").innerHTML = d.images
        .map(
          (img) =>
            '<div class="gallery-shot g-' + img.tone + '">' +
            '<span class="glyph">' + img.glyph + "</span>" +
            '<span class="gallery-label">' + img.label + "</span></div>",
        )
        .join("");
    } else {
      gallerySection.hidden = true;
    }

    document.getElementById("dDesc").textContent =
      d.desc || "这个项目的详细介绍正在补充中，可先查看仓库 README 了解功能与使用方式。";

    document.getElementById("dLicense").textContent = d.license || "未注明";
    document.getElementById("dUpdated").textContent = d.updated || proj.date;

    detailEmpty.hidden = true;
    detailBody.hidden = false;
  }
}
