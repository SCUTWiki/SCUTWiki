/* 开源模块原型数据（取自 src/views/Opensource/opensourceData.js，未改动原文件） */
window.OS_DATA = (function () {
  var CATS = ['建模', '程序', '数据', '其他'];

  var PROJECTS = [
    { name: 'SCUT 课程表导出', author: 'lin', cat: '程序', stars: 12500, visits: 8400, date: '2026-01-10', tone: 'blue', glyph: '{ }' },
    { name: '校园地图 API', author: 'maple', cat: '数据', stars: 9800, visits: 6200, date: '2026-01-08', tone: 'violet', glyph: '◎' },
    { name: '宿舍网络一键配置', author: 'wifi_5g', cat: '程序', stars: 8600, visits: 5100, date: '2025-12-28', tone: 'mint', glyph: '$' },
    { name: '五山校区 3D 建模', author: 'poly', cat: '建模', stars: 7200, visits: 4400, date: '2025-12-20', tone: 'amber', glyph: '△' },
    { name: '选课冲突检测脚本', author: 'kira', cat: '程序', stars: 6900, visits: 5800, date: '2025-12-12', tone: 'slate', glyph: '<>' },
    { name: '图书馆座位热力图', author: 'heat', cat: '数据', stars: 6100, visits: 3900, date: '2025-12-02', tone: 'rose', glyph: '▤' },
    { name: '社团招新信息聚合', author: 'clubhub', cat: '数据', stars: 5400, visits: 2800, date: '2025-11-25', tone: 'blue', glyph: '⊞' },
    { name: '校历 ICS 订阅', author: 'cal', cat: '程序', stars: 4800, visits: 3100, date: '2025-11-18', tone: 'violet', glyph: '↻' },
    { name: '实验室设备预约看板', author: 'lab_ops', cat: '建模', stars: 4100, visits: 2200, date: '2025-11-10', tone: 'mint', glyph: '▦' },
    { name: '二手交易比价器', author: 'second', cat: '数据', stars: 3700, visits: 1900, date: '2025-11-02', tone: 'amber', glyph: '¥' },
    { name: '校园跑腿地图', author: 'run', cat: '建模', stars: 3200, visits: 1500, date: '2025-10-26', tone: 'slate', glyph: '◈' },
    { name: '开源项目徽章生成器', author: 'badge', cat: '其他', stars: 2900, visits: 1200, date: '2025-10-20', tone: 'rose', glyph: '★' }
  ];

  var TONES = [
    { key: 'blue', name: '靛青' },
    { key: 'mint', name: '墨绿' },
    { key: 'violet', name: '黛紫' },
    { key: 'amber', name: '赭石' },
    { key: 'rose', name: '胭脂' },
    { key: 'slate', name: '墨灰' }
  ];

  var GLYPHS = ['{ }', '<>', '◎', '△', '$', '★', '▤', '⊞'];

  var PROJECT_DETAILS = {
    'SCUT 课程表导出': {
      brief: '把教务系统课表一键导出为 ICS 日历文件，可导入手机 / 电脑日历，不再手动抄课表。',
      images: [
        { tone: 'blue', glyph: '{ }', label: '课表导出界面' },
        { tone: 'mint', glyph: '▤', label: '日历导入效果' }
      ],
      desc: '本项目面向华南理工大学学生，解决每学期手动录入课表到日历的麻烦。装上浏览器扩展后，在教务系统课表页点一下即可导出 ICS 文件，支持按周次、节次解析课程，并识别单双周课程。\n\n主要功能：一键抓取当前学期课表；导出标准 ICS 日历文件；课程地点、教师信息一并带入；后续计划支持课表分享链接与考试安排同步。',
      license: 'MIT',
      updated: '2026-01-10'
    }
  };

  var MY_POSTS = [
    {
      id: 1, name: '基于 STM32 的环境监测站', cat: '硬件 / 固件', date: '2026-11-25',
      tone: 'blue', glyph: '△', status: 'reviewing',
      steps: [
        { state: 'done', title: '投稿已提交', desc: '2026-11-25 14:32 · 进入审核队列' },
        { state: 'done', title: '编辑部初审', desc: '仓库可访问、许可证 MIT、README 完整，内容无违规' },
        { state: 'current', title: '等待作者补充材料', note: '缺少运行效果截图；一句话简介未说明适用人群。请在 7 天内补充后重新提交复审。' },
        { state: 'pending', title: '复审', desc: '材料补充完成后进入复审队列' },
        { state: 'pending', title: '收录上线', desc: '复审通过后展示在项目列表中' }
      ]
    },
    {
      id: 2, name: '课程表导出脚本', cat: '程序', date: '2026-11-18',
      tone: 'mint', glyph: '{ }', status: 'listed',
      steps: [
        { state: 'done', title: '投稿已提交', desc: '2026-11-18 10:05' },
        { state: 'done', title: '编辑部初审', desc: '通过' },
        { state: 'done', title: '复审', desc: '材料齐全，复核通过' },
        { state: 'done', title: '收录上线', desc: '2026-11-20 已展示在项目列表' }
      ]
    },
    {
      id: 3, name: '实验室设备预约看板', cat: '建模', date: '2026-11-06',
      tone: 'violet', glyph: '▤', status: 'pending',
      steps: [
        { state: 'done', title: '投稿已提交', desc: '2026-11-06 16:48' },
        { state: 'current', title: '待审核', desc: '已进入队列，等待编辑处理' },
        { state: 'pending', title: '复审', desc: '' },
        { state: 'pending', title: '收录上线', desc: '' }
      ]
    },
    {
      id: 4, name: '校园地图 API', cat: '数据', date: '2026-10-29',
      tone: 'rose', glyph: '◎', status: 'rejected',
      steps: [
        { state: 'done', title: '投稿已提交', desc: '2026-10-29 09:20' },
        { state: 'denied', title: '未通过 · 已驳回', note: '仓库未声明开源许可证，且接口文档缺失。补充 LICENSE 与使用说明后可重新投稿。' }
      ]
    }
  ];

  var POST_STATUS = {
    pending: { label: '待审核', cls: 'st-pending' },
    reviewing: { label: '修改中', cls: 'st-reviewing' },
    listed: { label: '已收录', cls: 'st-listed' },
    rejected: { label: '已驳回', cls: 'st-rejected' }
  };

  var TL_DOT = { done: '✓', current: '!', pending: '○', denied: '✕' };

  var NOTICES = [
    { text: 'SCUTwiki 正式开源', meta: '2026-01-12' },
    { text: '开源社区投稿规范已更新', meta: '2026-01-06' },
    { text: '第一批 Issue 欢迎认领', meta: '2025-12-30' }
  ];

  function fmt(n) {
    if (n >= 10000) return (n / 1000).toFixed(1) + 'k';
    if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
    return String(n);
  }

  function normText(s) {
    return String(s || '').toLowerCase().replace(/\s+/g, '');
  }

  function isSubsequence(short, long) {
    if (!short) return false;
    var i = 0;
    for (var k = 0; k < long.length; k++) {
      if (long[k] === short[i]) i++;
      if (i === short.length) return true;
    }
    return i === short.length;
  }

  function scoreProject(p, q) {
    var name = normText(p.name);
    var author = normText(p.author);
    var cat = normText(p.cat);
    if (name === q) return 100;
    if (name.indexOf(q) === 0) return 80;
    if (name.indexOf(q) > -1) return 60;
    if (author === q) return 50;
    if (author.indexOf(q) > -1) return 40;
    if (cat.indexOf(q) > -1) return 30;
    if (isSubsequence(q, name)) return 15;
    if (isSubsequence(q, author)) return 10;
    return -1;
  }

  return {
    CATS: CATS,
    PROJECTS: PROJECTS,
    TONES: TONES,
    GLYPHS: GLYPHS,
    PROJECT_DETAILS: PROJECT_DETAILS,
    MY_POSTS: MY_POSTS,
    POST_STATUS: POST_STATUS,
    TL_DOT: TL_DOT,
    NOTICES: NOTICES,
    fmt: fmt,
    normText: normText,
    scoreProject: scoreProject
  };
})();
