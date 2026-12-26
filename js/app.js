/* 共识笔记 · 区块链开发学习中心 · 前端逻辑 */
(function () {
  // 文案翻译：英文模式查字典，中文或未命中返回原文。数据由 i18n 按语言预加载为同名全局。
  const T = (window.I18N && window.I18N.t) || function (s) { return s; };
  const C = window.__CONTENT__;
  const LP = window.__LEARN_PATH__ || { steps: [] };
  const docsById = {};
  C.docs.forEach(d => { docsById[d.id] = d; });
  const docsByChTitle = {};
  C.docs.forEach(d => { docsByChTitle[d.chapter + '/' + d.title] = d; });

  // 阅读顺序 = 侧栏导航顺序：按各阶段分组依次排列（供翻页/键盘 ←→ 使用）
  const navOrder = [];
  C.meta.chapters.forEach(ch => {
    ch.groups.forEach(g => g.docIds.forEach(id => { if (docsById[id]) navOrder.push(id); }));
  });
  // 原理笔记文档的阅读顺序（用于原理笔记的上一篇 / 下一篇）
  const principleOrder = [];
  (C.meta.principles || []).forEach(g => g.docIds.forEach(id => { if (docsById[id]) principleOrder.push(id); }));

  // 解析路径步骤引用的文档（"章节/标题"），cards 引用跳复习卡片模式
  function resolveRef(ref) {
    const d = docsById[ref] || docsByChTitle[ref];
    if (!d) return null;
    return { id: d.id, title: d.title, hash: '#/doc/' + d.id };
  }

  // ---------- 本地进度 ----------
  const LS_DOC = 'bcr_docs_v1';
  const LS_CARD = 'bcr_cards_v1';
  const LS_NAV = 'bcr_nav_v1';
  const LS_PATH = 'bcr_path_v1';
  const LS_IQ = 'bcr_iq_v7';
  const LS_NAV_COLLAPSED = 'bcr_nav_collapsed_v1';
  let navCollapsed = localStorage.getItem(LS_NAV_COLLAPSED) === '1';
  let docProgress = JSON.parse(localStorage.getItem(LS_DOC) || '{}');
  let cardProgress = JSON.parse(localStorage.getItem(LS_CARD) || '{}');
  let navOpen = JSON.parse(localStorage.getItem(LS_NAV) || '{}');
  // 课程二级菜单展开态（一级「课程」按钮控制）
  const LS_COURSE_OPEN = 'bcr_course_open_v1';
  let courseOpen = localStorage.getItem(LS_COURSE_OPEN) !== '0';
  // 手动点击选中的章节：只在点过大标题后生效，不随文章变化
  let navSelId = null;
  // LESSON 分组的展开/收起记忆（key = 章节id/分组序号）
  const LS_NAV_GROUP = 'bcr_nav_group_v1';
  let navGroupOpen = JSON.parse(localStorage.getItem(LS_NAV_GROUP) || '{}');
  function saveNavGroup() { localStorage.setItem(LS_NAV_GROUP, JSON.stringify(navGroupOpen)); }
  let lastNavDocId = null; // 上一次渲染侧栏时所在的文档，用于判断是否切换了文档
  let pathProgress = JSON.parse(localStorage.getItem(LS_PATH) || '{}');
  let iqProgress = JSON.parse(localStorage.getItem(LS_IQ) || '{}');
  let pathStrict = localStorage.getItem(LS_PATH + '_strict') === '1';

  // ---------- 配色 ----------
  // 单一墨黑主题（:root 变量），不再提供切换

  // ---------- 单色图标（stroke 用 currentColor，跟随主题墨黑） ----------
  const _ICON_PATHS = {
    // 靶心：学习路径
    path: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/>',
    // 对话气泡：面试中心
    quiz: '<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4.6c-.5 0-.8-.6-.5-1l1.8-2.4A8.5 8.5 0 1 1 21 11.5z"/><line x1="8.5" y1="10" x2="15.5" y2="10"/><line x1="8.5" y1="13.5" x2="13" y2="13.5"/>',
    // 书本：文档
    book: '<path d="M5 19.5A2.5 2.5 0 0 1 7.5 17H19V3H7.5A2.5 2.5 0 0 0 5 5.5v14z"/><path d="M5 19.5A2.5 2.5 0 0 0 7.5 22H19"/>',
    // 层叠：卡片
    cards: '<polygon points="12 2.5 21.5 7.5 12 12.5 2.5 7.5"/><polyline points="2.5 12 12 17 21.5 12"/><polyline points="2.5 16.5 12 21.5 21.5 16.5"/>',
    // 圆圈对勾：已掌握 / 完成
    check: '<circle cx="12" cy="12" r="9"/><polyline points="8.2 12.4 10.8 15 15.8 9.4"/>',
    // 定位：位置/当前
    pin: '<path d="M12 21.5s-6.5-5.6-6.5-10.5a6.5 6.5 0 1 1 13 0c0 4.9-6.5 10.5-6.5 10.5z"/><circle cx="12" cy="11" r="2.2"/>',
    // 循环箭头：进行中
    refresh: '<polyline points="21.5 3.5 21.5 9.5 15.5 9.5"/><path d="M20.6 14.5a9 9 0 1 1-2-9.4l2.9 4.4"/>',
    // 时钟：时长
    clock: '<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.2 13.8"/>',
    // 锁：严格模式
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    // 开锁：自由模式
    unlock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.8-1.3"/>',
    // 链环：外部链接
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a4 4 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    // 行情折线：交易所
    exchange: '<path d="M3 17.5l5.5-5.5 3.5 3 6.5-7"/><polyline points="14.5 8 20 8 20 13.5"/><line x1="3" y1="21" x2="21" y2="21"/>',
    // 分层文档：标准速查
    standard: '<path d="M6 3h8l5 5v13H6z"/><polyline points="14 3 14 8 19 8"/><line x1="9" y1="12" x2="16" y2="12"/><line x1="9" y1="16" x2="16" y2="16"/>',
    // 播放：原理动画
    motion: '<circle cx="12" cy="12" r="9"/><polygon points="10 8 16 12 10 16 10 8" fill="currentColor" stroke="none"/>',
    // 井号：哈希
    hash: '<line x1="9" y1="3" x2="7" y2="21"/><line x1="17" y1="3" x2="15" y2="21"/><line x1="4" y1="9" x2="20" y2="9"/><line x1="3" y1="15" x2="19" y2="15"/>',
    // 树：Merkle 汇聚
    tree: '<circle cx="12" cy="4" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="12" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="M12 6v4M5.5 10h13M5.5 10v7M12 10v7M18.5 10v7"/>',
    // 节点：共识收敛
    nodes: '<circle cx="12" cy="5" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="19" cy="18" r="2"/><path d="M10.8 6.8L6.3 16.2M13.2 6.8l4.5 9.4M7 18h10"/>',
    // 盾：51% 攻击
    shield: '<path d="M12 3l8 3v6c0 5-3.4 8.2-8 9.5C7.4 20.2 4 17 4 12V6z"/><path d="M9 12l2 2 4-4"/>',
    // 公文包：实战项目
    briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="3" y1="12.5" x2="21" y2="12.5"/>',
    // 层叠：课程阶段
    layers: '<polygon points="12 2.5 21.5 7.5 12 12.5 2.5 7.5"/><polyline points="2.5 12 12 17 21.5 12"/><polyline points="2.5 16.5 12 21.5 21.5 16.5"/>',
  };
  function ico(name) {
    return `<svg class="ico" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${_ICON_PATHS[name]}</svg>`;
  }

  // ---------- 原理动画：入门第一站，独立于实战项目 ----------
  const MOTION = {
    name: 'CHAIN MOTION',
    tagline: T('区块链原理动画学堂'),
    kind: T('可视化学习'),
    icon: 'motion',
    stageLabel: T('入门第一站 · 贯穿全部阶段'),
    desc: T('把抽象原理变成能动手的 3D 动画。33 关从哈希雪崩、Merkle 汇聚到共识收敛、51% 攻击逐帧演示，配原理精讲、章节测验与 Boss 战，最后一站从零上手永续合约与撮合引擎。'),
    features: [
      T('33 关 Three.js 交互动画：粒子、流线、自动运镜对应真实原理，可拖拽旋转与点击触发'),
      T('原理精讲 + 测验 + 章节 Boss：文字讲义、引线标注即时对照动画，进度本地保存'),
      T('永续合约实战：12 步从接口定义到清算风控，真实 Solidity 片段'),
      T('撮合引擎实战：12 步从订单簿到结算与高级交付，教学模拟不接真实资金'),
    ],
    tags: ['Three.js', T('原理动画'), T('DeFi 实战'), T('教学模拟'), T('无构建静态站')],
    url: 'https://ustbmz.github.io/chainMotion/',
    cta: T('打开动画学堂'),
    linkLabel: T('GitHub 仓库'),
    repoUrl: 'https://github.com/ustbmz/chainMotion',
  };

  // ---------- 学习工具箱：课程里学到的概念，在这里有能打开操作的实物 ----------
  const PROJECTS = [
    {
      name: 'cex-go',
      tagline: T('教学用加密货币交易所'),
      kind: T('动手实验'),
      icon: 'exchange',
      stage: 'proj',
      stageLabel: T('搭配阶段 03 · 后端实战'),
      desc: T('一个能真正下单的交易所：订单簿按价格优先、时间优先撮合，余额用 decimal 字符串记账而不是 float64。页面可以看完盘口下限价单、看资产，也可以开永续仓和平仓。'),
      features: [
        T('订单簿 + 撮合引擎：每个交易对一个协程，WAL 落盘，现货账本 decimal 记账'),
        T('现货 / 永续：限价下单、撤单、资产查询，模拟账户与现货 USDT 分开'),
        T('React 盘口：/trade 看盘下单、/orders 委托、/assets 充值、/futures 永续'),
        T('测试网配套：ClaimableUSDT 教学币 + LayerZero 跨链 ytUSDT'),
      ],
      tags: ['Go', T('撮合引擎'), 'decimal / WAL', 'React', 'Solidity', 'Supabase JWT'],
      url: 'https://github.com/ustbmz/cex-go',
      cta: T('打开仓库'),
      linkLabel: T('项目笔记'),
      repoUrl: 'https://github.com/ustbmz/cex-go/blob/main/%E9%A1%B9%E7%9B%AE%E7%AC%94%E8%AE%B0.md',
    },
    {
      name: T('ERC / EIP 标准速查'),
      tagline: T('按真实业务场景组织的标准学习站'),
      kind: T('速查手册'),
      icon: 'standard',
      stage: 'proj',
      stageLabel: T('搭配阶段 04 · 合约实战'),
      desc: T('不是按编号背标准，而是先看它在哪个协议里被用、为什么非它不可。14 个常用 ERC/EIP 标准按 DEX / 借贷 / NFT / 钱包 / AI+Web3 五类场景组织，打开就能查。'),
      features: [
        T('14 个标准 × 5 类场景：Uniswap / Aave / OpenSea / MetaMask / Agent 支付'),
        T('每个标准含核心接口表、可复制示例、常见踩坑与折叠面试问答'),
        T('速查表按场景筛选 + 关键词搜索，附按依赖关系排的学习路径'),
        T('15 道自测题即时判分，「已掌握」进度保存在本地'),
      ],
      tags: ['ERC-20', 'EIP-712', 'ERC-4337', 'ERC-4626', T('无构建静态站')],
      url: 'https://ustbmz.github.io/ERC/',
      cta: T('打开速查站'),
      linkLabel: T('GitHub 仓库'),
      repoUrl: 'https://github.com/ustbmz/ERC',
    },
  ];

  function saveDoc() { localStorage.setItem(LS_DOC, JSON.stringify(docProgress)); }
  function saveCard() { localStorage.setItem(LS_CARD, JSON.stringify(cardProgress)); }
  function saveNav() { localStorage.setItem(LS_NAV, JSON.stringify(navOpen)); }
  function savePath() { localStorage.setItem(LS_PATH, JSON.stringify(pathProgress)); localStorage.setItem(LS_PATH + '_strict', pathStrict ? '1' : '0'); }
  function saveIQ() { localStorage.setItem(LS_IQ, JSON.stringify(iqProgress)); }

  // ---------- markdown 渲染 ----------
  marked.setOptions({ gfm: true, breaks: false });

  function slugify(text, used) {
    let s = text.trim().toLowerCase().replace(/[^\w\u4e00-\u9fa5]+/g, '-').replace(/^-+|-+$/g, '') || 'h';
    if (used[s] !== undefined) { used[s]++; s += '-' + used[s]; } else used[s] = 0;
    return s;
  }

  function escapeHtml(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function renderMD(md) {
    const used = {};
    // 关键：marked 会把 \( \) \[ \] 当成转义括号吃掉反斜杠，
    // 导致 KaTeX 行内公式 (\sqrt{k}) 无法识别。
    // 所以先在 markdown 解析前把所有公式段抽成占位符，解析后再还原。
    const mathStore = [];
    const protect = re => { md = md.replace(re, m => `@@MATH${mathStore.push(m) - 1}@@`); };
    protect(/\$\$[\s\S]+?\$\$/g);
    protect(/\\\([\s\S]+?\\\)/g);
    protect(/\\\[[\s\S]+?\\\]/g);

    // 提取标题生成锚点
    const el = document.createElement('div');
    el.className = 'md-body';
    let html = marked.parse(md);
    // 还原公式原文（HTML 转义后放回），交给 KaTeX 渲染
    html = html.replace(/@@MATH(\d+)@@/g, (_, i) => escapeHtml(mathStore[+i]));
    el.innerHTML = html;
    // mermaid 图：先把代码块换成容器（避免被 hljs 高亮），交给全局观察器渲染
    el.querySelectorAll('pre > code[class*="language-mermaid"]').forEach(code => {
      const div = document.createElement('div');
      div.className = 'md-mermaid';
      div.textContent = code.textContent;
      div.dataset.src = code.textContent; // 保留源码，切换主题时可按新配色重新渲染
      code.parentElement.replaceWith(div);
    });
    // 标题加 id（用于目录）
    const tocItems = [];
    el.querySelectorAll('h2, h3').forEach(h => {
      const id = slugify(h.textContent, used);
      h.id = id;
      tocItems.push({ level: h.tagName, id, text: h.textContent });
    });
    // 代码高亮
    el.querySelectorAll('pre code').forEach(block => {
      try { hljs.highlightElement(block); } catch (e) { /* ignore */ }
    });
    // 数学公式
    try {
      renderMathInElement(el, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '\\[', right: '\\]', display: true },
          { left: '\\(', right: '\\)', display: false },
        ],
        throwOnError: false,
      });
    } catch (e) { /* ignore */ }
    return { html: `<div class="md-body">${el.innerHTML}</div>`, toc: tocItems };
  }

  // ---------- mermaid 图渲染 ----------
  // renderMD 只负责把 ```mermaid 代码块换成 <div class="md-mermaid">；
  // 真正画图由这里的全局观察器完成：内容插入 DOM 后自动渲染（文档页/卡片/面试答案通用）。
  let mermaidInited = false;
  function initMermaid() {
    if (mermaidInited) return true;
    if (typeof mermaid === 'undefined') return false;
    const dark = currentTheme() === 'dark';
    mermaid.initialize({
      startOnLoad: false,
      theme: 'base',
      themeVariables: dark ? {
        // 深色科技主题：深蓝底 + 青色描边
        darkMode: true,
        fontFamily: '-apple-system, "Segoe UI", Helvetica, Arial, sans-serif',
        fontSize: '14px',
        background: '#0a101c',
        primaryColor: '#13203a',
        primaryBorderColor: '#3b82a8',
        primaryTextColor: '#e3e9f5',
        secondaryColor: '#16213a',
        secondaryBorderColor: '#2c3c5a',
        tertiaryColor: '#0e1524',
        lineColor: '#7aa2c8',
        textColor: '#d3daea',
        edgeLabelBackground: '#0a101c',
        clusterBkg: '#0e1524',
        clusterBorder: '#2c3c5a',
        nodeBorder: '#3b82a8',
        mainBkg: '#13203a',
        actorBkg: '#13203a',
        actorBorder: '#3b82a8',
        actorTextColor: '#e3e9f5',
        actorLineColor: '#7aa2c8',
        signalColor: '#c9d6ea',
        signalTextColor: '#d3daea',
        labelBoxBkgColor: '#13203a',
        labelBoxBorderColor: '#3b82a8',
        labelTextColor: '#e3e9f5',
        loopTextColor: '#d3daea',
        noteBkgColor: '#2a2440',
        noteTextColor: '#e3e9f5',
        noteBorderColor: '#7c5cff',
        activationBkgColor: '#1d2f4d',
        sequenceNumberColor: '#04121c',
      } : {
        // 贴近 Primer Light 配色（墨黑主色）
        fontFamily: '-apple-system, "Segoe UI", Helvetica, Arial, sans-serif',
        fontSize: '14px',
        primaryColor: '#eaeef2',
        primaryBorderColor: '#c3ccd6',
        primaryTextColor: '#1f2328',
        secondaryColor: '#f6f8fa',
        secondaryBorderColor: '#d0d7de',
        tertiaryColor: '#ffffff',
        lineColor: '#57606a',
        edgeLabelBackground: '#ffffff',
        clusterBkg: '#f6f8fa',
        clusterBorder: '#d0d7de',
      },
      flowchart: { curve: 'basis' },
    });
    mermaidInited = true;
    return true;
  }

  // mermaid.js 2.9MB，按需加载：页面里真的有图才去拉（多数页面没有，零开销）
  let mermaidLoading = null;
  function loadMermaid() {
    if (typeof mermaid !== 'undefined') return Promise.resolve();
    if (!mermaidLoading) {
      mermaidLoading = new Promise((res, rej) => {
        const s = document.createElement('script');
        s.src = 'vendor/mermaid.min.js';
        s.onload = res;
        s.onerror = () => { mermaidLoading = null; rej(new Error(T('mermaid.js 加载失败'))); };
        document.head.appendChild(s);
      });
    }
    return mermaidLoading;
  }

  let mermaidTimer = null;
  function scheduleMermaid(root) {
    const selfPending = root.matches && root.matches('.md-mermaid:not([data-done])');
    const pending = selfPending
      ? [root]
      : Array.from(root.querySelectorAll ? root.querySelectorAll('.md-mermaid:not([data-done])') : []);
    if (!pending.length) return;
    clearTimeout(mermaidTimer);
    mermaidTimer = setTimeout(() => {
      loadMermaid().then(() => {
        if (!initMermaid()) return;
        pending.forEach(n => n.setAttribute('data-done', '1')); // 先标记，防止观察器重复触发
        mermaid.run({ nodes: pending })
          .catch(err => console.warn(T('mermaid 渲染失败：'), err));
      }).catch(err => console.warn(err.message));
    }, 0);
  }

  new MutationObserver(muts => {
    for (const m of muts) {
      for (const n of m.addedNodes) {
        if (n.nodeType === 1) scheduleMermaid(n);
      }
    }
  }).observe(document.body, { childList: true, subtree: true });

  function toast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 1800);
  }


  // ---------- 科技感：主题切换 ----------
  const LS_THEME = 'bcr_theme_v1';
  function currentTheme() { return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark'; }
  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    const btn = document.getElementById('themeToggle');
    if (btn) {
      const label = t === 'dark' ? '切换到浅色主题' : T('切换到深色科技主题');
      btn.title = label; btn.setAttribute('aria-label', label);
    }
  }
  applyTheme(currentTheme());
  const themeBtn = document.getElementById('themeToggle');
  if (themeBtn) themeBtn.onclick = () => {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(LS_THEME, next); } catch (e) {}
    applyTheme(next);
    // mermaid 图的颜色在渲染时写进 SVG，切换主题后重新渲染当前页
    route();
    if (typeof mermaid !== 'undefined' && document.querySelector('.md-mermaid')) {
      mermaidInited = false;
      document.querySelectorAll('.md-mermaid[data-done]').forEach(n => {
        if (n.dataset.src) { n.textContent = n.dataset.src; n.removeAttribute('data-done'); n.removeAttribute('data-processed'); }
      });
      scheduleMermaid(document.body);
    }
  };

  // ---------- 科技感：首页动态区块链条（Canvas，轻量） ----------
  let heroAnim = null;
  function stopHeroChain() {
    if (heroAnim) { cancelAnimationFrame(heroAnim.raf); heroAnim = null; }
  }
  function startHeroChain(canvas) {
    stopHeroChain();
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const state = { raf: 0, canvas };
    heroAnim = state;
    let W = 0, H = 0, dpr = 1;
    function resize() {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(1, r.width); H = Math.max(1, r.height);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    // 伪随机（固定种子，画面稳定）
    let seed = 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const HEX = '0123456789abcdef';
    const cols = [];
    for (let i = 0; i < 9; i++) {
      const chars = [];
      for (let k = 0; k < 14; k++) chars.push(HEX[Math.floor(rnd() * 16)]);
      cols.push({ x: 0.60 + i * 0.045, speed: 6 + rnd() * 10, off: rnd() * 200, chars });
    }
    const blocks = [];
    for (let i = 0; i < 5; i++) blocks.push({ p: i / 5, size: 26 + rnd() * 10, label: String(i).padStart(2, '0') });

    function colors() {
      const dark = currentTheme() === 'dark';
      return dark
        ? { line: 'rgba(76,201,240,', accent: 'rgba(76,201,240,', purple: 'rgba(150,120,255,', text: 'rgba(160,220,245,', alpha: 1 }
        : { line: 'rgba(44,90,160,', accent: 'rgba(44,90,160,', purple: 'rgba(13,148,136,', text: 'rgba(44,90,160,', alpha: 0.75 };
    }

    function draw(t) {
      const c = colors();
      ctx.clearRect(0, 0, W, H);
      // 右侧区域淡入，左侧文字区域保持干净
      ctx.save();
      const fade = ctx.createLinearGradient(W * 0.5, 0, W * 0.72, 0);
      fade.addColorStop(0, 'rgba(0,0,0,0)'); fade.addColorStop(1, 'rgba(0,0,0,1)');
      // 哈希字符流
      ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      ctx.textAlign = 'center';
      cols.forEach((col, ci) => {
        const x = col.x * W;
        if (x > W - 8) return;
        const lh = 15;
        const shift = ((t / 1000) * col.speed + col.off) % lh;
        for (let k = -1; k < H / lh + 1; k++) {
          const y = k * lh + shift;
          const a = (0.05 + 0.16 * ((k + ci) % 5) / 4) * c.alpha * Math.max(0, Math.min(1, (x - W * 0.5) / (W * 0.22)));
          ctx.fillStyle = c.text + a.toFixed(3) + ')';
          const idx = ((k + Math.floor(((t / 1000) * col.speed + col.off) / lh)) % col.chars.length + col.chars.length) % col.chars.length;
          ctx.fillText(col.chars[idx], x, y);
        }
      });
      // 缓慢流动的区块链（沿一条斜向曲线）
      const x0 = W * 0.66, x1 = W * 0.97;
      const path = p => {
        const x = x0 + (x1 - x0) * p;
        const y = H * 0.5 + Math.sin(p * Math.PI * 1.6 + 0.4) * H * 0.26;
        return [x, y];
      };
      ctx.beginPath();
      for (let i = 0; i <= 60; i++) { const [x, y] = path(i / 60); if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
      ctx.strokeStyle = c.line + (0.28 * c.alpha) + ')';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 6]);
      ctx.stroke();
      ctx.setLineDash([]);
      blocks.forEach((b, i) => {
        const p = (b.p + t / 60000) % 1;
        const [x, y] = path(p);
        const edge = Math.min(1, p / 0.12, (1 - p) / 0.12);
        const a = Math.max(0, edge) * c.alpha;
        const s = b.size;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.sin(t / 5000 + i) * 0.06);
        ctx.fillStyle = (i % 2 ? c.purple : c.accent) + (0.08 * a).toFixed(3) + ')';
        ctx.strokeStyle = (i % 2 ? c.purple : c.accent) + (0.55 * a).toFixed(3) + ')';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(-s / 2, -s / 2, s, s, 6); else ctx.rect(-s / 2, -s / 2, s, s);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = (i % 2 ? c.purple : c.accent) + (0.7 * a).toFixed(3) + ')';
        ctx.font = '600 10px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
        ctx.fillText('#' + b.label, 0, 3.5);
        ctx.restore();
      });
      ctx.restore();
    }

    let last = 0;
    function loop(ts) {
      if (heroAnim !== state || !canvas.isConnected) { return; }
      if (!document.hidden && ts - last > 40) { draw(ts); last = ts; } // 约 25fps，足够柔和且省电
      state.raf = requestAnimationFrame(loop);
    }
    if (reduce) { draw(0); } // 尊重“减少动态效果”：只画一帧静态画面
    else { state.raf = requestAnimationFrame(loop); }
    state.redraw = () => draw(performance.now());
    window.addEventListener('resize', () => { if (canvas.isConnected) { resize(); draw(performance.now()); } }, { passive: true });
  }


  // ---------- 深色主题：插图分类（浅底图 / 深底图） ----------
  // 浅底图在深色下加浅色圆角衬底、细边框和柔和阴影，看起来像有意的图片卡片；深底图保持原样。
  // 通过缩小采样后的亮度中位数判断，跨域图片服务器允许匿名读取像素；读不到时按浅底图处理。
  const imgToneCache = {};
  function classifyImageTone(img) {
    const apply = () => {
      const key = img.currentSrc || img.src;
      if (imgToneCache[key]) { img.classList.add(imgToneCache[key]); return; }
      let tone = 'img-light';
      try {
        const w = 64, h = Math.max(1, Math.round(64 * img.naturalHeight / Math.max(1, img.naturalWidth)));
        const c = document.createElement('canvas'); c.width = w; c.height = h;
        const ctx = c.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, w, h);
        const d = ctx.getImageData(0, 0, w, h).data;
        const lum = [];
        for (let i = 0; i < d.length; i += 4) {
          if (d[i + 3] < 200) continue; // 忽略截图自带的透明阴影边
          lum.push(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]);
        }
        if (lum.length) {
          lum.sort((a, b) => a - b);
          tone = lum[Math.floor(lum.length / 2)] >= 128 ? 'img-light' : 'img-dark';
        }
      } catch (e) { tone = 'img-light'; }
      imgToneCache[key] = tone;
      img.classList.remove('img-light', 'img-dark');
      img.classList.add(tone);
    };
    if (!img.crossOrigin && /^https?:/i.test(img.getAttribute('src') || '')) {
      // 需要以匿名跨域方式重新请求，才能读取像素（服务器返回 Access-Control-Allow-Origin: *）
      img.crossOrigin = 'anonymous';
      const src = img.src; img.src = src;
    }
    if (img.complete && img.naturalWidth) apply();
    else img.addEventListener('load', apply, { once: true });
  }
  function classifyDocImages(root) {
    if (!root || !root.querySelectorAll) return;
    root.querySelectorAll('.md-body img').forEach(classifyImageTone);
  }

  // ---------- 学习路径：文档页完成反馈 ----------
  let pendingChainConfirm = null; // { idx, title } 从文档页底部完成某步并跳转后，在下一页顶部显示一次
  let chainConfirmTimer = null;
  function showChainConfirm() {
    if (!pendingChainConfirm) return;
    const info = pendingChainConfirm;
    pendingChainConfirm = null;
    const old = document.getElementById('chainConfirm');
    if (old) old.remove();
    const el = document.createElement('div');
    el.id = 'chainConfirm';
    el.className = 'chain-confirm';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    el.innerHTML = `<span class="ccf-block" aria-hidden="true">✓</span><span class="ccf-text"><b>${stepLabel(info.idx)}已上链 · 已确认</b><span class="ccf-title">${escapeHtml(info.title)}</span></span>`;
    document.body.appendChild(el);
    clearTimeout(chainConfirmTimer);
    chainConfirmTimer = setTimeout(() => {
      el.classList.add('leaving');
      setTimeout(() => el.remove(), 400);
    }, 3200);
  }

  // ---------- 路由 ----------
  const main = document.getElementById('main');
  const nav = document.getElementById('nav');

  let currentDocId = null;

  function route() {
    stopHeroChain(); // 离开首页时停止首页动画
    main.onscroll = null; // 清除上一页可能残留的目录滚动监听
    main.classList.remove('has-doc-toc', 'iq-active');
    const hash = location.hash || '#/home';
    const m = hash.match(/^#\/(doc|cards)\/(.+)$/);
    if (hash === '#/home' || hash === '') { currentDocId = null; renderHome(); }
    else if (hash === '#/motion') { currentDocId = null; renderMotion(); }
    else if (hash === '#/principles') { currentDocId = null; renderPrinciples(); }
    else if (hash === '#/path') { currentDocId = null; renderPath(); }
    else if (hash === '#/interview') { currentDocId = null; renderInterview(); }
    else if (hash === '#/projects') { currentDocId = null; renderProjects(); }
    else if (hash === '#/progress') { currentDocId = null; renderProgress(); }
    else if (hash.startsWith('#/search/')) { currentDocId = null; renderSearch(decodeURIComponent(hash.slice(9))); }
    else if (m) { currentDocId = m[2]; renderDoc(m[2], m[1] === 'cards'); }
    else { currentDocId = null; renderHome(); }
    renderNav();
    main.scrollTop = 0;
    updateTopbarProgress();
    enhanceA11y(main);
    enhanceA11y(nav);
    classifyDocImages(main);
    showChainConfirm();
    // 英文模式：翻译模板输出里残留的静态中文文本节点（正文 .md-body 保留中文）
    if (window.I18N && window.I18N.localizeDOM) {
      window.I18N.localizeDOM(nav);
      window.I18N.localizeDOM(main);
    }
  }

  // ---------- 侧栏 ----------
  // 课程章节在侧栏的短名（仅显示用，完整标题仍在 title 和正文里）
  const CH_SHORT = {
    'go': T('Golang 基础'),
    'solidity': T('Solidity 合约'),
    'backend': T('后端实战'),
    'defi': T('合约实战'),
    'project': T('项目拆解'),
  };
  function renderNav() {
    let html = `    <div class="nav-chapter path-entry">
      <div class="nav-chapter-head ${location.hash === '#/path' ? 'path-active' : ''}" data-go-path="1" title="学习路径">
        <span class="num">${ico('path')}</span>
        <span>学习路径</span>
      </div>
    </div>
<div class="nav-chapter path-entry motion-entry">
      <div class="nav-chapter-head ${location.hash === '#/motion' ? 'path-active' : ''}" data-go-motion="1" title="原理动画">
        <span class="num">${ico('motion')}</span>
        <span>原理动画</span>
      </div>
    </div>
    <div class="nav-chapter path-entry principle-entry">
      <div class="nav-chapter-head ${location.hash === '#/principles' ? 'path-active' : ''}" data-go-principles="1" title="原理笔记">
        <span class="num">${ico('book')}</span>
        <span>原理笔记</span>
      </div>
    </div>
    <div class="nav-chapter path-entry iq-entry">
      <div class="nav-chapter-head ${location.hash === '#/interview' ? 'path-active' : ''}" data-go-interview="1" title="面试中心">
        <span class="num">${ico('quiz')}</span>
        <span>面试中心</span>
      </div>
    </div>
    <div class="nav-chapter path-entry project-entry">
      <div class="nav-chapter-head ${location.hash === '#/projects' ? 'path-active' : ''}" data-go-project="1" title="工具箱 · 实战项目">
        <span class="num">${ico('briefcase')}</span>
        <span>工具箱</span>
      </div>
    </div>
    <div class="nav-chapter path-entry course-entry ${courseOpen ? '' : 'closed'}">
      <div class="nav-chapter-head ${location.hash.startsWith('#/doc') ? 'path-active' : ''}" data-toggle-course="1" title="课程阶段">
        <span class="num">${ico('layers')}</span>
        <span>课程</span>
        <span class="arrow">${courseOpen ? '▾' : '▸'}</span>
      </div>
    </div>
    <div class="course-sub ${courseOpen ? '' : 'closed'}">`;
    C.meta.chapters.forEach(ch => {
      const docIds = ch.groups.reduce((a, g) => a.concat(g.docIds), []);
      // 默认折叠：只自动展开当前正在阅读的章节
      // 导航进入某章的优先级高于「手动收起」的记忆——从路径/首页跳到文档时必须展开，否则高亮项藏在折叠区里
      const containsCurrent = !!currentDocId && docIds.includes(currentDocId);
      if (containsCurrent && navOpen[ch.id] === false) { delete navOpen[ch.id]; saveNav(); }
      const open = navOpen[ch.id] !== undefined ? navOpen[ch.id] : containsCurrent;
      const isSel = navSelId ? navSelId === ch.id : containsCurrent;
      html += `<div class="nav-chapter ${open ? '' : 'closed'}" data-ch="${ch.id}">
        <div class="nav-chapter-head ${isSel ? 'active' : ''}" data-toggle="${ch.id}" title="${ch.title}">
          <span class="num">${ch.num}</span>
          <span>${CH_SHORT[ch.id] || ch.title}</span>
        </div>`;
      ch.groups.forEach((g, gi) => {
        // 分组默认收起；只自动展开当前文档所在的分组。
        // 切换到新文档时，清掉该分组「手动收起」的记忆，保证高亮项可见；停留在同一篇时尊重手动收起。
        const gKey = ch.id + '/' + gi;
        const gIds = g.docIds.filter(id => docsById[id]);
        const gHasCurrent = !!currentDocId && gIds.includes(currentDocId);
        if (gHasCurrent && currentDocId !== lastNavDocId && navGroupOpen[gKey] === false) { delete navGroupOpen[gKey]; saveNavGroup(); }
        const gOpen = navGroupOpen[gKey] !== undefined ? navGroupOpen[gKey] : gHasCurrent;
        const gDone = gIds.filter(id => docProgress[id]).length;
        html += `<div class="nav-group ${gOpen ? '' : 'closed'} ${gHasCurrent ? 'has-current' : ''}" data-group="${gKey}" aria-expanded="${gOpen}" title="${g.name}（${gIds.length} 篇）">
          <span class="g-arrow">${gOpen ? '▾' : '▸'}</span>
          <span class="g-name">${g.name}</span>
          <span class="g-count" title="已完成 ${gDone} / ${gIds.length} 篇">${gDone ? gDone + '/' : ''}${gIds.length}</span>
        </div>`;
        g.docIds.forEach(id => {
          const d = docsById[id];
          if (!d) return;
          const active = currentDocId === id ? 'active' : '';
          const doneCls = docProgress[id] ? 'done' : '';
          html += `<div class="nav-doc ${active} ${doneCls} ${gOpen ? '' : 'g-hidden'}" data-go="doc/${id}" data-in-group="${gKey}">
            <span class="dot"></span>
            <span style="overflow:hidden;text-overflow:ellipsis">${d.title}</span>
            ${d.qa ? '<span class="qa-badge">卡</span>' : ''}
          </div>`;
        });
      });
      html += `</div>`;
    });
    html += `</div>`; // course-sub 二级容器
    nav.innerHTML = html;
    lastNavDocId = currentDocId;
    // 分组标题：点击展开/收起该分组的资料（可同时展开多个分组）
    nav.querySelectorAll('.nav-group[data-group]').forEach(el => {
      el.onclick = () => {
        const key = el.dataset.group;
        const willOpen = el.classList.contains('closed');
        navGroupOpen[key] = willOpen;
        saveNavGroup();
        el.classList.toggle('closed', !willOpen);
        el.setAttribute('aria-expanded', String(willOpen));
        el.querySelector('.g-arrow').textContent = willOpen ? '▾' : '▸';
        nav.querySelectorAll('.nav-doc[data-in-group]').forEach(d => { if (d.dataset.inGroup === key) d.classList.toggle('g-hidden', !willOpen); });
      };
    });
    // 文档阅读态：把高亮项滚进侧栏可视区（block:nearest 只滚侧栏容器，不影响主区）
    if (currentDocId) {
      const activeEl = nav.querySelector('.nav-doc.active');
      if (activeEl) activeEl.scrollIntoView({ block: 'nearest' });
    }
    nav.querySelectorAll('[data-toggle]').forEach(el => {
      el.onclick = (e) => {
        // 折叠态点章节图标：先展开侧栏，让文档列表可见
        if (navCollapsed) {
          navCollapsed = false;
          localStorage.setItem(LS_NAV_COLLAPSED, '0');
          applyNavCollapsed();
        }
        const ch = el.dataset.toggle;
        // 点右侧箭头 = 总开关：当前有展开就全部折叠；已全折叠则恢复展开当前章
        if (e.target.closest('.arrow')) {
          const anyOpen = nav.querySelectorAll('.nav-chapter[data-ch]:not(.closed)').length > 0;
          nav.querySelectorAll('.nav-chapter[data-ch]').forEach(c => {
            const id = c.dataset.ch;
            const willOpen = !anyOpen && id === ch;
            navOpen[id] = willOpen;
            c.classList.toggle('closed', !willOpen);
          });
          saveNav();
          return;
        }
        // 手风琴：展开被点的章节，其余章节全部折叠
        nav.querySelectorAll('.nav-chapter[data-ch]').forEach(c => {
          const id = c.dataset.ch;
          const willOpen = id === ch;
          navOpen[id] = willOpen;
          c.classList.toggle('closed', !willOpen);
        });
        saveNav();
        // 点击大标题只切换颜色：深蓝挪到被点的这一章，不涉及文章内容
        navSelId = ch;
        nav.querySelectorAll('.nav-chapter[data-ch] > .nav-chapter-head').forEach(h => h.classList.remove('active'));
        el.classList.add('active');
      };
    });
    nav.querySelectorAll('[data-go]').forEach(el => {
      el.onclick = () => { location.hash = '#/' + el.dataset.go; };
    });
    const goMotion = nav.querySelector('[data-go-motion]');
    if (goMotion) goMotion.onclick = () => { location.hash = '#/motion'; };
    const goPrinciples = nav.querySelector('[data-go-principles]');
    if (goPrinciples) goPrinciples.onclick = () => { location.hash = '#/principles'; };
    const goPath = nav.querySelector('[data-go-path]');
    if (goPath) goPath.onclick = () => { location.hash = '#/path'; };
    const goIQ = nav.querySelector('[data-go-interview]');
    if (goIQ) goIQ.onclick = () => { location.hash = '#/interview'; };
    const goProject = nav.querySelector('[data-go-project]');
    if (goProject) goProject.onclick = () => { location.hash = '#/projects'; };
    // 「课程」一级按钮：切换二级菜单展开/收起（折叠态先展开侧栏）
    const courseBtn = nav.querySelector('[data-toggle-course]');
    if (courseBtn) courseBtn.onclick = () => {
      if (navCollapsed) {
        navCollapsed = false;
        localStorage.setItem(LS_NAV_COLLAPSED, '0');
        applyNavCollapsed();
      }
      courseOpen = !courseOpen;
      localStorage.setItem(LS_COURSE_OPEN, courseOpen ? '1' : '0');
      renderNav();
    };
  }

  // ---------- 学习路径 ----------
  function pathStats() {
    const total = LP.steps.length;
    const done = LP.steps.filter(s => pathProgress[s.id] === 'done').length;
    const doing = LP.steps.filter(s => pathProgress[s.id] === 'doing').length;
    const hoursTotal = LP.steps.reduce((a, s) => a + (s.h || 0), 0);
    const hoursLeft = LP.steps.filter(s => pathProgress[s.id] !== 'done').reduce((a, s) => a + (s.h || 0), 0);
    const nextIdx = LP.steps.findIndex(s => pathProgress[s.id] !== 'done');
    return { total, done, doing, hoursTotal, hoursLeft, nextIdx: nextIdx === -1 ? total : nextIdx, pct: total ? Math.round(done / total * 100) : 0 };
  }

  function stepLocked(idx) {
    if (!pathStrict) return false;
    const stats = pathStats();
    return idx > stats.nextIdx;
  }


  // ---------- 学习路径辅助 ----------
  // 某一步的资料列表（按顺序）：[{ kind: 'doc'|'cards'|'motion'|'link', ... }]
  function stepResources(st) {
    const out = [];
    if (!st) return out;
    if (st.motion) out.push({ kind: 'motion', hash: '#/motion', title: T('原理动画 · 动画学堂') });
    (st.docs || []).forEach(r => { const d = resolveRef(r); if (d) out.push({ kind: 'doc', id: d.id, hash: d.hash, title: d.title }); });
    if (st.cards) { const d = resolveRef(st.cards); if (d) out.push({ kind: 'cards', id: d.id, hash: '#/cards/' + d.id, title: d.title }); }
    if (st.link) out.push({ kind: 'link', url: st.link.url, title: st.link.name });
    return out;
  }
  // 点击「开始学习」时打开的目标：第一份资料
  function stepTargetHash(stepId) {
    const st = LP.steps.find(x => x.id === stepId);
    const r = stepResources(st)[0];
    if (!r) return null;
    if (r.kind === 'link') { window.open(r.url, '_blank', 'noopener'); return '#/path'; }
    return r.hash;
  }
  // 当前页面（文档 / 卡片 / 原理动画）对应的路径步骤：优先进行中的，其次未完成的，最后任意匹配
  function stepsForCurrent(docId, cardMode) {
    const hash = location.hash;
    return LP.steps.map((st, i) => ({ st, i })).filter(({ st }) => {
      if (hash === '#/motion') return !!st.motion;
      if (!docId) return false;
      const inDocs = (st.docs || []).some(r => { const d = resolveRef(r); return d && d.id === docId; });
      const inCards = !!st.cards && (() => { const d = resolveRef(st.cards); return d && d.id === docId; })();
      return inDocs || inCards;
    });
  }
  function pickStep(list) {
    return list.find(x => pathProgress[x.st.id] === 'doing') || list.find(x => pathProgress[x.st.id] !== 'done') || list[0] || null;
  }
  function stepLabel(i) { return T('第 ') + (i + 1) + T(' 步'); }
  // 资料页顶部：属于路径第 N 步
  function pathTopBanner(docId) {
    const hit = pickStep(stepsForCurrent(docId));
    if (!hit) return '';
    const { st, i } = hit;
    const state = pathProgress[st.id] || 'todo';
    const more = stepsForCurrent(docId).length - 1;
    return `<div class="path-banner">
      <a href="#/path" class="pb-back">← 学习路径</a>
      <span class="pb-text">属于路径<b>${stepLabel(i)}</b> · ${escapeHtml(st.t)}</span>
      <span class="step-state st-${state}">${state === 'done' ? '已完成' : state === 'doing' ? '进行中' : '未开始'}</span>
      ${more > 0 ? `<span class="pb-more">另有 ${more} 步也用到本页</span>` : ''}
    </div>`;
  }
  // 资料页底部：完成本步，进入下一步
  function pathBottomBar(docId) {
    const hit = pickStep(stepsForCurrent(docId));
    if (!hit) return '';
    const { st, i } = hit;
    const next = LP.steps[i + 1];
    const state = pathProgress[st.id] || 'todo';
    return `<div class="path-bottom">
      <div class="pbt-info">
        <div class="pbt-label">学习路径 · ${stepLabel(i)} / 共 ${LP.steps.length} 步</div>
        <div class="pbt-title">${escapeHtml(st.t)}</div>
        ${next ? `<div class="pbt-next">下一步：${escapeHtml(next.t)}</div>` : '<div class="pbt-next">这是路径的最后一步 🎉</div>'}
      </div>
      <div class="pbt-actions">
        ${state !== 'done'
          ? `<button class="btn primary" data-path-done="${st.id}">${next ? '完成本步，进入下一步 →' : '完成本步 🎉'}</button>`
          : `<span class="pbt-done">${ico('check')} 本步已完成</span>${next ? `<button class="btn primary" data-path-next="${next.id}">进入下一步 →</button>` : ''}`}
      </div>
    </div>`;
  }
  function bindPathBars() {
    main.querySelectorAll('[data-path-done]').forEach(el => el.onclick = () => {
      const id = el.dataset.pathDone;
      pathProgress[id] = 'done'; savePath();
      justConfirmedStep = id;
      const i = LP.steps.findIndex(s => s.id === id);
      const st = LP.steps[i];
      const next = LP.steps[i + 1];
      pendingChainConfirm = { id, idx: i, title: st.t }; // 跳转后在下一页显示「已上链 · 已确认」
      toast(`完成「${st.t}」✅`);
      if (next) {
        if (stepLocked(i + 1)) { location.hash = '#/path'; return; }
        if (pathProgress[next.id] !== 'done') { pathProgress[next.id] = 'doing'; savePath(); }
        const target = stepTargetHash(next.id) || '#/path';
        if (location.hash === target) route(); else location.hash = target;
      } else {
        location.hash = '#/path';
      }
    });
    main.querySelectorAll('[data-path-next]').forEach(el => el.onclick = () => {
      const target = stepTargetHash(el.dataset.pathNext) || '#/path';
      if (location.hash === target) route(); else location.hash = target;
    });
  }
  // 文档标记已读后：把引用该文档且尚未开始的路径步骤标为进行中
  function markStepsDoingForDoc(docId) {
    let changed = 0;
    LP.steps.forEach(st => {
      const refs = [...(st.docs || []), ...(st.cards ? [st.cards] : [])];
      if (refs.some(r => { const d = resolveRef(r); return d && d.id === docId; }) && !pathProgress[st.id]) {
        pathProgress[st.id] = 'doing'; changed++;
      }
    });
    if (changed) savePath();
    return changed;
  }

  let pendingPathStage = null;
  let justConfirmedStep = null; // 刚被标记完成的步骤，用于播放一次「已确认」动画
  // ---------- 学习路径：阶段折叠 ----------
  const LS_PATH_STAGE = 'bcr_path_stage_open_v1';
  let pathStageOpen = {};
  let pathStageCur = null;
  try { const o = JSON.parse(localStorage.getItem(LS_PATH_STAGE) || '{}'); pathStageOpen = o.open || {}; pathStageCur = (o.cur === undefined ? null : o.cur); } catch (e) {}
  function savePathStageOpen() { try { localStorage.setItem(LS_PATH_STAGE, JSON.stringify({ cur: pathStageCur, open: pathStageOpen })); } catch (e) {} }
  function currentPathStage() {
    const doing = LP.steps.find(s => pathProgress[s.id] === 'doing');
    if (doing) return doing.stage;
    const ni = pathStats().nextIdx;
    const st = LP.steps[Math.min(ni, LP.steps.length - 1)];
    return st ? st.stage : 0;
  }

  function renderPath() {
    const stats = pathStats();
    const circ = 2 * Math.PI * 30;
    const ring = `<svg class="ring" width="76" height="76" viewBox="0 0 76 76">
      <circle cx="38" cy="38" r="30" fill="none" style="stroke:var(--bg-hover)" stroke-width="7"/>
      <circle cx="38" cy="38" r="30" fill="none" stroke="url(#ringGrad)" stroke-width="7" stroke-linecap="round"
        stroke-dasharray="${circ}" stroke-dashoffset="${circ * (1 - stats.pct / 100)}" transform="rotate(-90 38 38)"/>
      <defs><linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" style="stop-color:var(--accent)"/><stop offset="100%" style="stop-color:var(--accent-2)"/>
      </linearGradient></defs>
      <text x="38" y="43" text-anchor="middle" font-size="15" font-weight="700" style="fill:var(--text)">${stats.pct}%</text>
    </svg>`;

    const nextStep = LP.steps[stats.nextIdx];
    const heroHtml = nextStep ? `<div class="path-hero" id="pathHero">
        <div class="ph-left">
          <div class="ph-label">下一步推荐</div>
          <div class="ph-title">${stepLabel(stats.nextIdx)} · ${nextStep.t}</div>
          <div class="ph-desc">${nextStep.d}</div>
          <div class="ph-meta">${ico('clock')} 预计 ${nextStep.h} 小时 · 完成后自动进入下一步</div>
        </div>
        <button class="btn primary big" data-start="${nextStep.id}">继续学习</button>
      </div>` : `<div class="path-hero done-all"><div class="ph-left">
          <div class="ph-title">🎉 恭喜！你已经走完了整条学习路径</div>
          <div class="ph-desc">可以开始复习卡片模式查漏补缺，或者把网站分享给朋友照着学习。</div>
        </div></div>`;

    let stagesHtml = '';
    const stageDefs = (LP.stages && LP.stages.length)
      ? LP.stages
      : C.meta.chapters.map((c, i) => ({ stage: i + 1, chapter: c.id }));
    const STAGE_CN = [T('零'), T('一'), T('二'), T('三'), T('四'), T('五'), T('六'), T('七')];
    // 默认只展开「当前阶段」：进行中步骤所在阶段，否则下一步所在阶段；全新进度即阶段 0。
    // 用户手动展开/折叠记在 localStorage；当前阶段变化时（完成一步进入新阶段）清掉记录，回到默认。
    const curStage = currentPathStage();
    if (pathStageCur !== curStage) {
      pathStageCur = curStage;
      pathStageOpen = {};
      savePathStageOpen();
    }
    stageDefs.forEach((sd, sdIdx) => {
      const s = sd.stage;
      const stageOpen = pathStageOpen[s] !== undefined ? !!pathStageOpen[s] : s === curStage;
      const chMeta = C.meta.chapters.find(c => c.id === sd.chapter) || {};
      const ch = { num: sd.num || chMeta.num || String(s), title: sd.title || chMeta.title || '', weeks: sd.weeks || chMeta.weeks || '' };
      const steps = LP.steps.map((st, i) => ({ ...st, idx: i })).filter(st => st.stage === s);
      const done = steps.filter(st => pathProgress[st.id] === 'done').length;
      const stageAllDone = steps.length > 0 && done === steps.length;
      stagesHtml += `<div class="path-stage ${sdIdx === stageDefs.length - 1 ? 'stage-last' : ''} ${stageAllDone ? 'stage-linked' : ''} ${stageOpen ? '' : 'stage-collapsed'}" data-stage="${s}">
        <div class="path-stage-head" data-stage-toggle="${s}" role="button" tabindex="0" aria-expanded="${stageOpen}" title="${stageOpen ? '折叠' : '展开'}这一阶段">
          <span class="ps-arrow" aria-hidden="true">${stageOpen ? '▾' : '▸'}</span>
          <span class="ps-badge">${ch.num}</span>
          <span class="ps-title">${ch.title}</span>
          <span class="ps-weeks">阶段${STAGE_CN[s] || s}${ch.weeks ? ' · 共 ' + ch.weeks + ' 周' : ''}</span>${sd.tag ? `<span class="ps-tag">${sd.tag}</span>` : ''}
          <div class="ps-bar"><div style="width:${steps.length ? done / steps.length * 100 : 0}%"></div></div>
          <span class="ps-count ${done === steps.length ? 'all-done' : ''}">${done} / ${steps.length} 已完成</span>
        </div>
        <div class="path-stage-body">
        ${sd.note ? `<div class="path-stage-note">${ico('pin')} ${sd.note} <span class="doc-chip" data-goto-step="z01">从阶段 0 开始 →</span></div>` : ''}
        <div class="path-steps">`;
      steps.forEach((st, si) => {
        const state = pathProgress[st.id] || 'todo';
        const locked = stepLocked(st.idx);
        const isLastInStage = si === steps.length - 1;
        const docChips = (st.docs || []).map(r => {
          const d = resolveRef(r);
          return d ? `<span class="doc-chip" data-goto="${d.hash}">${d.title || r.split('/')[1]}</span>` : '';
        }).join('');
        const cardChip = st.cards ? `<span class="doc-chip card" data-goto="#/cards/${resolveRef(st.cards).id}">${ico('cards')} ${(resolveRef(st.cards) || {}).title || st.cards.split('/')[1]}</span>` : '';
        const motionChip = st.motion ? `<span class="doc-chip motion" data-goto="#/motion">${ico('motion')} 原理动画 · 动画学堂入口</span><span class="doc-chip ext" data-url="${MOTION.url}" title="${MOTION.url}">直接打开动画学堂 ↗</span>` : '';
        const extChip = st.link ? `<span class="doc-chip ext" data-url="${st.link.url}" title="${st.link.url}">📖 ${st.link.name} ↗</span>` : '';
        const action = locked
          ? `<button class="btn small" disabled>🔒 待解锁</button>`
          : state === 'done'
            ? `<button class="btn small done-state" data-reset="${st.id}">${ico('check')} 已完成</button>`
            : state === 'doing'
              ? `<button class="btn small primary" data-done="${st.id}">标记完成</button>`
              : `<button class="btn small" data-start="${st.id}">开始学习</button>`;
        stagesHtml += `<div class="path-step ${state} ${locked ? 'locked' : ''} ${isLastInStage ? 'chain-last' : ''} ${state === 'done' ? 'chain-linked' : ''} ${justConfirmedStep === st.id ? 'just-confirmed' : ''}" id="step-${st.id}">
          <div class="step-block" title="${stepLabel(st.idx)}"><span class="sb-num">${String(st.idx + 1).padStart(2, '0')}</span></div>
          <div class="step-body">
            <div class="step-title-row">
              <span class="step-title">${st.t}</span>
              <span class="step-state st-${state}">${state === 'done' ? ico('check') + ' 已上链 · 已确认' : state === 'doing' ? '进行中' : '未开始'}</span>
              <span class="step-hours">${ico('clock')} ${st.h} 小时</span>
            </div>
            <div class="step-desc">${st.d}</div>
            ${(docChips || cardChip || extChip || motionChip) ? `<div class="step-docs">${motionChip}${docChips}${cardChip}${extChip}</div>` : ''}
          </div>
          <div class="step-action">${action}</div>
        </div>`;
      });
      stagesHtml += `</div></div></div>`;
    });

    main.innerHTML = `<div class="main-inner">
      <div class="path-header">
        <div class="path-header-left">
          <h1>${ico('path')}学习路径</h1>
          <p>跟着路线一步一步走：每一步都有目标、学习资料和预计时长。完成一步，自动推荐下一步。</p>
        </div>
        ${ring}
      </div>
      <div class="path-stats">
        <span class="stat-pill">${ico('pin')} 共 <b>${stats.total}</b> 步</span>
        <span class="stat-pill">${ico('check')} 已完成 <b>${stats.done}</b> 步</span>
        <span class="stat-pill">${ico('refresh')} 进行中 <b>${stats.doing}</b> 步</span>
        <span class="stat-pill">${ico('clock')} 剩余约 <b>${stats.hoursLeft}</b> 小时</span>
        <button class="btn small" id="strictToggle">${pathStrict ? `${ico('lock')} 严格模式已开启（按顺序解锁）` : `${ico('unlock')} 自由模式（可跳跃学习）`}</button>
      </div>
      <div class="path-legend"><span>每个步骤是一个「区块」，按顺序连成一条链</span><span><b>■</b> 已上链 · 已确认</span></div>
      ${heroHtml}
      ${stagesHtml}
    </div>`;

    main.querySelectorAll('[data-start]').forEach(el => el.onclick = () => {
      const id = el.dataset.start;
      if (pathProgress[id] !== 'done') { pathProgress[id] = 'doing'; savePath(); }
      const target = stepTargetHash(id);
      if (target) {
        toast('开始学习，加油 🚀');
        if (location.hash === target) route(); else location.hash = target;
      } else {
        toast('开始学习，加油 🚀'); renderPath();
        const el2 = document.getElementById('step-' + id);
        if (el2) el2.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
    main.querySelectorAll('[data-goto-step]').forEach(el => el.onclick = () => {
      const e2 = document.getElementById('step-' + el.dataset.gotoStep);
      if (e2) e2.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    main.querySelectorAll('[data-done]').forEach(el => el.onclick = () => {
      pathProgress[el.dataset.done] = 'done'; savePath();
      justConfirmedStep = el.dataset.done;
      const st = LP.steps.find(s => s.id === el.dataset.done);
      toast(`完成「${st.t}」✅`); renderPath();
    });
    main.querySelectorAll('[data-reset]').forEach(el => el.onclick = () => {
      delete pathProgress[el.dataset.reset]; savePath(); toast('已重置该步骤'); renderPath();
    });
    main.querySelectorAll('[data-goto]').forEach(el => el.onclick = () => { location.hash = el.dataset.goto; });
    main.querySelectorAll('[data-url]').forEach(el => el.onclick = () => { window.open(el.dataset.url, '_blank', 'noopener'); });
    const strictBtn = document.getElementById('strictToggle');
    if (strictBtn) strictBtn.onclick = () => {
      pathStrict = !pathStrict; savePath();
      toast(pathStrict ? '严格模式：只有完成当前步骤才能解锁下一步' : T('自由模式：所有步骤均可学习'));
      renderPath();
    };
    if (justConfirmedStep) {
      const jc = document.getElementById('step-' + justConfirmedStep);
      justConfirmedStep = null;
      if (jc) jc.scrollIntoView({ block: 'nearest' });
    }
    main.querySelectorAll('[data-stage-toggle]').forEach(head => {
      const toggle = () => {
        const stg = head.closest('.path-stage');
        const s = head.dataset.stageToggle;
        const willOpen = stg.classList.contains('stage-collapsed');
        pathStageOpen[s] = willOpen; savePathStageOpen();
        stg.classList.toggle('stage-collapsed', !willOpen);
        head.setAttribute('aria-expanded', String(willOpen));
        head.title = (willOpen ? '折叠' : T('展开')) + T('这一阶段');
        const arrow = head.querySelector('.ps-arrow');
        if (arrow) arrow.textContent = willOpen ? '▾' : '▸';
      };
      head.onclick = toggle;
    });
    if (pendingPathStage) {
      const cid = pendingPathStage; pendingPathStage = null;
      const sd = ((LP.stages && LP.stages.length) ? LP.stages : []).find(x => x.chapter === cid);
      const first = sd ? LP.steps.find(st => st.stage === sd.stage) : null;
      if (sd) {
        const stgEl = main.querySelector('.path-stage[data-stage="' + sd.stage + '"]');
        const headEl = stgEl && stgEl.querySelector('[data-stage-toggle]');
        if (stgEl && stgEl.classList.contains('stage-collapsed') && headEl) headEl.click();
      }
      const el = first && document.getElementById('step-' + first.id);
      const target = el ? el.closest('.path-stage') : null;
      if (target) setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }), 40);
    }
  }

  // 首页「继续学习」的去向：优先进行中的步骤，其次第一个未完成的步骤（即下一步）；全新进度为第 1 步
  function resumeTarget() {
    const hasProgress = LP.steps.some(s => pathProgress[s.id]) || Object.keys(docProgress).some(id => docsById[id] && docProgress[id]);
    const doingIdx = LP.steps.findIndex(s => pathProgress[s.id] === 'doing');
    const stats = pathStats();
    if (stats.nextIdx >= LP.steps.length && doingIdx === -1) return { allDone: true, hasProgress: true, hash: '#/path' };
    const idx = doingIdx >= 0 ? doingIdx : Math.max(0, stats.nextIdx);
    const step = LP.steps[idx];
    const r = stepResources(step)[0];
    let hash = '#/path';
    let start = false;
    if (r && r.kind !== 'link') { hash = r.hash; start = true; }
    return { idx, step, hash, start, doing: doingIdx >= 0, hasProgress: hasProgress || doingIdx >= 0 || stats.done > 0, allDone: false };
  }

  // ---------- 首页 ----------
  function chapterStats(ch) {
    const docIds = ch.groups.reduce((a, g) => a.concat(g.docIds), []);
    const readCount = docIds.filter(id => docProgress[id]).length;
    const cards = C.cards.filter(c => c.chapter === ch.id);
    const known = cards.filter(c => cardProgress[c.id] === 'known').length;
    return { docIds, readCount, total: docIds.length, cards, known, cardTotal: cards.length };
  }

  function renderHome() {
    const totalDocs = C.docs.length;
    const readTotal = Object.keys(docProgress).filter(id => docsById[id]).length;
    const knownTotal = Object.keys(cardProgress).filter(id => cardProgress[id] === 'known').length;
    const iqCount = (window.__INTERVIEW__ || { questions: [] }).questions.length;

    // 阶段卡瘦身：一条进度条 + 一行状态；零值时不显示数字
    let cardsHtml = C.meta.chapters.map(ch => {
      const st = chapterStats(ch);
      const pct = st.total ? Math.round(st.readCount / st.total * 100) : 0;
      const statLine = st.readCount > 0
        ? `已读 <b>${st.readCount}/${st.total}</b> 篇${st.cardTotal ? ` · 卡片掌握 <b>${st.known}/${st.cardTotal}</b> 张` : ''}`
        : `<span class="cc-empty">还没有进度 · 开始读第一篇后这里会亮起来</span>`;
      return `<div class="chapter-card" data-go-stage="${ch.id}" role="link" tabindex="0" title="进入学习路径中的这一阶段">
        <div class="cc-head">
          <span class="cc-num">阶段 ${ch.num}</span>
          <h3>${ch.title}</h3>
          <span class="cc-weeks">${ch.weeks} 周</span>
        </div>
        <div class="cc-summary">${ch.summary}</div>
        <div class="progress-bar"><div style="width:${pct}%"></div></div>
        <div class="cc-stat">${statLine}</div>
      </div>`;
    }).join('');

    // 首页唯一主按钮「继续学习」：有进度时进入当前该学的那一步，没有进度时进入路径第 1 步
    const continueHtml = (() => {
      if (!LP.steps.length) return '';
      const r = resumeTarget();
      const st = pathStats();
      let sub;
      if (r.allDone) sub = T('已完成全部 ') + st.total + T(' 步，可以回到学习路径回顾');
      else if (!r.hasProgress) sub = T('从') + stepLabel(0) + T('开始 · ') + escapeHtml(r.step.t);
      else sub = T('已完成 ') + st.done + ' / ' + st.total + T(' 步 · ') + (r.doing ? '继续' : T('下一步')) + '：' + stepLabel(r.idx) + escapeHtml(r.step.t);
      return '<div class="home-continue">'
        + '<button class="btn primary big" id="homeContinue">' + (r.allDone ? '查看学习路径' : T('继续学习')) + ' →</button>'
        + '<span class="hc-sub">' + sub + '</span>'
      + '</div>';
    })();

    // 统计收成一行小字，零值项（已读/掌握）隐藏
    let metaLine = `${ico('book')}<b>${totalDocs}</b> 篇文档 <span class="sep">·</span> ${ico('cards')}<b>${C.meta.cardCount}</b> 张卡片 <span class="sep">·</span> ${ico('quiz')}<b>${iqCount}</b> 道面试题`;
    if (readTotal > 0) metaLine += ` <span class="sep">·</span> ${ico('check')} 已读 <b>${readTotal}</b> 篇`;
    if (knownTotal > 0) metaLine += ` <span class="sep">·</span> ${ico('cards')} 卡片已掌握 <b>${knownTotal}</b> 张`;
    metaLine += ` <span class="sep">·</span> 更新于 ${C.meta.builtAt}`;

    main.innerHTML = `<div class="main-inner">
      <div class="home-hero">
        <canvas class="hero-chain" id="heroChain" aria-hidden="true"></canvas>
        <h1><svg width="26" height="26" viewBox="0 0 24 24" fill="none" style="vertical-align:-5px;margin-right:6px" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="lgHero" x1="0" y1="24" x2="24" y2="0" gradientUnits="userSpaceOnUse"><stop style="stop-color:var(--accent)"/><stop offset="1" style="stop-color:var(--accent-2)"/></linearGradient></defs><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" stroke="url(#lgHero)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 11a4 4 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" stroke="url(#lgHero)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>共识笔记 · 区块链开发学习中心</h1>
        <p>零基础从「阶段 0 · 区块链基础」和原理动画开始，再沿学习路径依次学习 Go 后端、Solidity 智能合约、Go-Ethereum 后端实战、合约实战与项目拆解；配合复习卡片和面试题库自测，在工具箱里动手验证。原理笔记按主题沉淀底层原理，方便随时翻查。</p>
        <div class="home-meta">${metaLine}</div>
      </div>
      ${continueHtml}
      <div class="home-section-label">学习阶段</div>
      <div class="chapter-grid">${cardsHtml}</div>
    </div>`;

    main.querySelectorAll('[data-go-stage]').forEach(el => {
      el.onclick = () => { pendingPathStage = el.dataset.goStage; if (location.hash === '#/path') route(); else location.hash = '#/path'; };
    });
    startHeroChain(document.getElementById('heroChain'));
    const contBtn = document.getElementById('homeContinue');
    if (contBtn) contBtn.onclick = () => {
      const r = resumeTarget();
      if (r.start && pathProgress[r.step.id] !== 'done') { pathProgress[r.step.id] = 'doing'; savePath(); }
      if (location.hash === r.hash) route(); else location.hash = r.hash;
    };
  }

  // ---------- 原理笔记（独立模块：按主题分组沉淀原理文章） ----------
  function renderPrinciples() {
    const groups = C.meta.principles || [];
    const total = groups.reduce((n, g) => n + g.docIds.length, 0);
    const listHtml = groups.flatMap(g => g.docIds.map(id => ({ d: docsById[id], topic: g.name })).filter(x => x.d)).map(({ d, topic }) => {
      const done = docProgress[d.id] ? 'done' : '';
      return `<div class="pr-doc ${done}" data-go="doc/${d.id}">
        <span class="pr-dot"></span><span class="pr-topic">${topic}</span><span class="pr-doc-title">${d.title}</span>${done ? '<span class="pr-read">✓ 已读</span>' : ''}<span class="pr-go">阅读 →</span>
      </div>`;
    }).join('');
    main.innerHTML = `<div class="main-inner principle-page">
      <section class="pr-hero">
        <div class="m-eyebrow">${ico('book')} 原理沉淀 · 长期查阅</div>
        <h1>原理笔记</h1>
        <p>把工作和学习中遇到的底层原理，一篇篇记下来，随时翻查——这里没有"学完"，只有"越攒越厚"。</p>
        <div class="pr-hero-stat"><b>${total}</b> 篇文章 · <b>${groups.length}</b> 个主题</div>
      </section>
      <div class="pr-groups"><div class="pr-docs pr-flat">${listHtml}</div></div>
    </div>`;
    main.querySelectorAll('[data-go]').forEach(el => {
      el.onclick = () => { location.hash = '#/' + el.dataset.go; };
    });
  }

  // ---------- 原理动画（入门第一站，独立于实战项目） ----------
  function renderMotion() {
    const p = MOTION;
    const beats = [
      { icon: 'hash',    t: T('哈希雪崩') },
      { icon: 'tree',    t: T('Merkle 汇聚') },
      { icon: 'nodes',   t: T('共识收敛') },
      { icon: 'shield',  t: T('51% 攻击') },
      { icon: 'exchange',t: T('永续合约') },
      { icon: 'standard',t: T('撮合引擎') },
    ];
    const stats = [
      { n: '33', u: T('篇'), t: T('配套精讲'), icon: 'book' },
      { n: '24', u: T('步'), t: T('实战演练'), icon: 'check' },
      { n: '4',  u: T('大'), t: T('学习模块'), icon: 'cards' },
    ];
    const flow = [
      { n: '01', icon: 'motion', t: T('看动画 · 建立直觉'), d: T('先用 3D 动画看懂原理怎么运转，把哈希、共识这些抽象概念变成脑子里的画面。') },
      { n: '02', icon: 'book', t: T('走路径 · 按阶段精读'), d: T('顺着学习路径逐阶段精读文档，补齐动画背后的细节、公式与来龙去脉。') },
      { n: '03', icon: 'check', t: T('再验证 · 回动画点一遍'), d: T('遇到卡壳的概念，回到动画点一遍、改个参数，直觉和细节就对上了。') },
    ];
    main.innerHTML = `<div class="main-inner motion-page">
      ${pathTopBanner(null)}
      <section class="m-hero">
        <div class="m-hero-mesh" aria-hidden="true"></div>
        <div class="m-hero-copy">
          <div class="m-eyebrow">${ico('motion')} 入门第一站 · 交互式 3D 动画</div>
          <h1>把区块链原理<br><em>变成看得见的动画</em></h1>
          <p>能动手的 3D 动画逐帧演示哈希雪崩、Merkle 汇聚、共识收敛与 51% 攻击，配套精讲、测验与实战——从看懂原理，到做出项目。</p>
          <div class="m-hero-actions">
            <a class="btn motion-cta-btn" href="${p.url}" target="_blank" rel="noopener noreferrer">${p.cta} <span>↗</span></a>
            <a class="m-hero-repo" href="${p.repoUrl}" target="_blank" rel="noopener noreferrer">${ico('link')}${p.linkLabel}</a>
          </div>
        </div>
        <div class="m-hero-visual" aria-hidden="true">
          <div class="m-orbit"><span class="m-node n1"></span><span class="m-node n2"></span><span class="m-node n3"></span><span class="m-node n4"></span></div>
          <div class="m-core"><b>33</b><span>关动画</span></div>
        </div>
      </section>

      <div class="m-stats">
        ${stats.map(s => `<div class="m-stat"><span class="ms-ico">${ico(s.icon)}</span><span class="ms-val"><b>${s.n}</b><i>${s.u}</i></span><span class="ms-label">${s.t}</span></div>`).join('')}
      </div>

      <div class="m-section-head"><h2>六大看点</h2><span>从底层原理，一路走到链上实战</span></div>
      <div class="m-beats">
        ${beats.map((b, i) => `<div class="m-beat"><span class="mb-num">0${i + 1}</span><span class="mb-icon">${ico(b.icon)}</span><span class="mb-t">${b.t}</span></div>`).join('')}
      </div>

      <div class="m-flow">
        ${flow.map((s, i) => `<div class="m-step"><span class="ms-n">${s.n}</span><div class="ms-copy"><h3>${ico(s.icon)}${s.t}</h3><p>${s.d}</p></div>${i < flow.length - 1 ? '<span class="ms-arrow">→</span>' : ''}</div>`).join('')}
      </div>
      ${pathBottomBar(null)}
    </div>`;
  }

  // 原理动画页的路径按钮
  (() => { const _rm = renderMotion; renderMotion = function () { _rm(); bindPathBars(); }; })();

  // ---------- 工具箱（学习中的实用工具） ----------
  function renderProjects() {
    const cardsHtml = PROJECTS.map((p, i) => {
      const stageHtml = `<span class="tool-stage">${p.stageLabel}</span>`;
      return `<article class="tool-card">
        <div class="tool-side">
          <div class="tool-num">0${i + 1}</div>
          <div class="tool-icon">${ico(p.icon)}</div>
        </div>
        <div class="tool-main">
          <div class="tool-kicker"><span class="tool-kind">${p.kind}</span>${stageHtml}</div>
          <h2>${p.name}</h2>
          <div class="tool-tagline">${p.tagline}</div>
          <p class="tool-desc">${p.desc}</p>
          <ul class="tool-features">${p.features.map(f => `<li>${ico('check')}<span>${f}</span></li>`).join('')}</ul>
          <div class="tool-tags">${p.tags.map(t => `<span class="tool-tag">${t}</span>`).join('')}</div>
        </div>
        <div class="tool-action">
          <a class="btn primary tool-cta" href="${p.url}" target="_blank" rel="noopener noreferrer">${p.cta} ↗</a>
          <a class="tool-repo" href="${p.repoUrl}" target="_blank" rel="noopener noreferrer">${ico('link')}${p.linkLabel}</a>
        </div>
      </article>`;
    }).join('');

    main.innerHTML = `<div class="main-inner tools-wrap">
      <div class="tools-hero">
        <div>
          <h1>${ico('exchange')}工具箱 · 边学边用</h1>
          <p>课程里读到的概念，在这里有能打开的实物：一个可以下单的交易所，一份随查随用的标准手册。学完一个知识点，就进来点一遍，比只读一遍记得牢。</p>
        </div>
        <div class="tools-hero-stat"><b>${PROJECTS.length}</b><span>个工具</span></div>
      </div>
      <div class="tools-tip">${ico('pin')}建议配合卡片上的「搭配阶段」使用 —— 学到对应阶段时，进来点一遍，动手验证记得更牢。</div>
      ${cardsHtml}
    </div>`;
    main.querySelectorAll('[data-go]').forEach(el => {
      el.onclick = () => { location.hash = '#/' + el.dataset.go; };
    });
  }

  // ---------- 文档页 ----------
  function renderDoc(docId, cardMode) {
    const d = docsById[docId];
    if (!d) { main.innerHTML = T('<div class="main-inner"><p>文档不存在</p></div>'); return; }
    const ch = C.meta.chapters.find(c => c.id === d.chapter);
    const isPrinciple = d.chapter === 'principles';
    const done = !!docProgress[docId];

    const cardCount = d.qa ? (d.cardEnd - d.cardStart) : 0;
    const header = `<div class="doc-header">
        <span class="doc-chapter-tag">${isPrinciple ? '原理笔记 · ' + (d.group || '原理') : '阶段 ' + ch.num + ' · ' + ch.title}</span>
        ${d.group ? `<span class="doc-group-name">${d.group}</span>` : ''}
        <div class="doc-actions">
          ${d.qa ? `<div class="mode-seg">
                   <span data-mode="read" class="${cardMode ? '' : 'on'}">📄 阅读</span>
                   <span data-mode="cards" class="${cardMode ? 'on' : ''}">${ico('cards')} 卡片 ×${cardCount}</span>
                 </div>` : ''}
          <button class="btn ${done ? 'btn-done' : ''}" id="markBtn">${done ? '✓ 已读' : '标记本文已读'}</button>
        </div>
      </div>
      <h1>${d.title}</h1>`;

    let body = '';
    let tocFloat = '';
    if (cardMode && d.qa) {
      body = renderCards(d);
    } else {
      // 正文自带的 `# 文档标题` 与头部 H1 重复，剥掉
      let mdText = d.content;
      const firstLine = (mdText.split('\n', 1)[0] || '').trim();
      if (firstLine === '# ' + d.title) mdText = mdText.slice(mdText.indexOf('\n')).replace(/^\s*\n+/, '');
      const { html, toc } = renderMD(mdText);
      if (toc.length > 2) {
        const links = toc.map(t =>
          `<a href="javascript:void(0)" class="${t.level === 'H3' ? 'l3' : ''}" data-anchor="${t.id}" title="${escapeHtml(t.text)}">${t.text}</a>`).join('');
        // 文内目录（窄屏回退用）
        body = `<div class="toc toc-inline"><div class="toc-title">目录</div>${links}</div>` + html;
        // 右侧悬浮目录（宽屏显示）
        tocFloat = `<aside class="doc-toc toc" id="docToc"><div class="toc-title">目录</div>${links}</aside>`;
      } else {
        body = html;
      }
    }

    main.innerHTML = `<div class="main-inner">${pathTopBanner(docId)}${header}${body}${pathBottomBar(docId)}${pagerHtml(docId)}</div>${tocFloat}`;
    bindPathBars();
    if (tocFloat) main.classList.add('has-doc-toc'); // 宽屏下给内容区让出右侧目录位

    // 交互绑定
    const markBtn = document.getElementById('markBtn');
    markBtn.onclick = () => {
      if (docProgress[docId]) { delete docProgress[docId]; toast('已取消本文已读标记'); }
      else {
        docProgress[docId] = true;
        const n = markStepsDoingForDoc(docId);
        toast(n ? `已标记本文已读 ✅ 路径中对应的 ${n} 步已标为进行中` : T('已标记本文已读 ✅'));
      }
      saveDoc();
      renderDoc(docId, cardMode);
    };
    main.querySelectorAll('[data-mode]').forEach(el => {
      el.onclick = () => { location.hash = `#/${el.dataset.mode}/${docId}`; };
    });
    main.querySelectorAll('[data-anchor]').forEach(el => {
      el.onclick = () => {
        const target = main.querySelector(`#${CSS.escape(el.dataset.anchor)}`);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      };
    });
    // 右侧悬浮目录：滚动时高亮当前小节，并让高亮项保持在面板可视区内
    const tocPanel = document.getElementById('docToc');
    if (tocPanel) {
      const heads = [...main.querySelectorAll('h2[id], h3[id]')];
      let ticking = false;
      const updateToc = () => {
        ticking = false;
        const mainTop = main.getBoundingClientRect().top;
        let cur = null;
        for (const h of heads) {
          if (h.getBoundingClientRect().top - mainTop <= 110) cur = h; else break;
        }
        tocPanel.querySelectorAll('a').forEach(a =>
          a.classList.toggle('active', !!cur && a.dataset.anchor === cur.id));
        const act = tocPanel.querySelector('a.active');
        if (act) {
          const ph = tocPanel.clientHeight;
          if (act.offsetTop < tocPanel.scrollTop + ph * 0.15 || act.offsetTop > tocPanel.scrollTop + ph * 0.75)
            tocPanel.scrollTop = act.offsetTop - ph / 2;
        }
      };
      main.onscroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(updateToc); } };
      updateToc();
    }
    main.querySelectorAll('[data-pager]').forEach(el => {
      el.onclick = () => { location.hash = `#/${el.dataset.mode}/${el.dataset.pager}`; };
    });
    bindCardEvents(d);
  }

  // ---------- 上一篇 / 下一篇（按侧栏导航顺序） ----------
  function pagerHtml(docId) {
    const d0 = docsById[docId];
    if (d0 && d0.chapter === 'principles') return principlePagerHtml(docId);
    const idx = navOrder.indexOf(docId);
    const prev = idx > 0 ? docsById[navOrder[idx - 1]] : null;
    const next = idx >= 0 && idx < navOrder.length - 1 ? docsById[navOrder[idx + 1]] : null;
    if (!prev && !next) return '';
    const btn = (d, dir) => d ? `
      <a class="pager-btn ${dir}" href="javascript:void(0)" data-pager="${d.id}" data-mode="doc">
        ${dir === 'next'
          ? `<span class="pager-title">${d.title}</span><span class="pager-label">下一篇 →</span>`
          : `<span class="pager-label">← 上一篇</span><span class="pager-title">${d.title}</span>`}
        <span class="pager-ch">阶段 ${(C.meta.chapters.find(c => c.id === d.chapter) || {}).num || ''}</span>
      </a>` : `<span class="pager-btn ${dir} empty"></span>`;
    return `<div class="doc-pager">${btn(prev, 'prev')}${btn(next, 'next')}</div>`;
  }

  function principlePagerHtml(docId) {
    const idx = principleOrder.indexOf(docId);
    if (idx < 0) return '';
    const prev = idx > 0 ? docsById[principleOrder[idx - 1]] : null;
    const next = idx < principleOrder.length - 1 ? docsById[principleOrder[idx + 1]] : null;
    const btn = (d, dir) => d ? `
      <a class="pager-btn ${dir}" href="#/doc/${d.id}" data-pager="${d.id}" data-mode="doc">
        ${dir === 'next'
          ? `<span class="pager-title">${d.title}</span><span class="pager-label">下一篇 →</span>`
          : `<span class="pager-label">← 上一篇</span><span class="pager-title">${d.title}</span>`}
        <span class="pager-ch">原理笔记 · ${d.group || ''}</span>
      </a>` : (dir === 'prev'
        ? `<a class="pager-btn prev" href="#/principles"><span class="pager-label">← 返回</span><span class="pager-title">原理笔记</span></a>`
        : `<a class="pager-btn next" href="#/principles"><span class="pager-title">原理笔记</span><span class="pager-label">返回 →</span></a>`);
    return `<div class="doc-pager">${btn(prev, 'prev')}${btn(next, 'next')}</div>`;
  }

  // 键盘 ←/→ 翻页（仅在文档页且未聚焦输入框时生效）
  document.addEventListener('keydown', e => {
    if (!currentDocId) return;
    const t = e.target;
    if (t && typeof t.matches === 'function' && t.matches('input, textarea, select')) return;
    const order = principleOrder.includes(currentDocId) ? principleOrder : navOrder;
    const idx = order.indexOf(currentDocId);
    if (e.key === 'ArrowLeft' && idx > 0) location.hash = `#/doc/${order[idx - 1]}`;
    if (e.key === 'ArrowRight' && idx >= 0 && idx < order.length - 1) location.hash = `#/doc/${order[idx + 1]}`;
  });

  // ---------- 复习卡片 ----------
  function renderCards(d) {
    const cards = C.cards.filter(c => c.docId === d.id);
    const known = cards.filter(c => cardProgress[c.id] === 'known').length;
    const groups = [...new Set(cards.map(c => c.group).filter(Boolean))];

    let listHtml = cards.map((c, i) => {
      const st = cardProgress[c.id];
      const { html } = renderMD(c.a);
      return `<div class="qa-card ${st === 'known' ? 'known' : st === 'review' ? 'review' : ''}" data-card="${c.id}">
        <div class="qa-q" data-q>
          <span class="q-num">${i + 1}</span>
          <span>${c.group ? `<span class="card-group-tag">${c.group}</span>` : ''}${c.q}</span>
          <span class="toggle-hint">点击展开答案 ▾</span>
        </div>
        <div class="qa-a md-body">${html}
          <div style="display:flex;gap:8px;margin-top:12px">
            <button class="btn small" data-set="known">${ico('check')} 已掌握</button>
            <button class="btn small" data-set="review">${ico('refresh')} 再看看</button>
            <button class="btn small" data-set="clear">清除</button>
          </div>
        </div>
      </div>`;
    }).join('');

    return `<div class="cards-toolbar">
        <span class="cards-progress">共 <b>${cards.length}</b> 张卡片 · 已掌握 <b>${known}</b> 张 · 点击问题展开答案，自测后标记掌握情况</span>
        <span style="flex:1"></span>
        <button class="btn small" id="expandAll">全部展开</button>
        <button class="btn small" id="collapseAll">全部收起</button>
        <button class="btn small" id="hideKnown">隐藏已掌握</button>
      </div>
      <div class="card-list">${listHtml}</div>`;
  }

  function bindCardEvents(d) {
    main.querySelectorAll('[data-card]').forEach(card => {
      const q = card.querySelector('[data-q]');
      q.onclick = () => {
        card.classList.toggle('open');
        const hint = card.querySelector('.toggle-hint');
        hint.textContent = card.classList.contains('open') ? '点击收起 ▴' : T('点击展开答案 ▾');
      };
      card.querySelectorAll('[data-set]').forEach(btn => {
        btn.onclick = (e) => {
          e.stopPropagation();
          const cid = card.dataset.card;
          const v = btn.dataset.set;
          if (v === 'clear') delete cardProgress[cid];
          else cardProgress[cid] = v;
          saveCard();
          card.classList.toggle('known', v === 'known');
          card.classList.toggle('review', v === 'review');
          toast(v === 'known' ? '标记为已掌握 🧠' : v === 'review' ? '标记为再看看 🔁' : T('已清除'));
        };
      });
    });
    const expandAll = document.getElementById('expandAll');
    if (expandAll) expandAll.onclick = () => {
      main.querySelectorAll('.qa-card').forEach(c => c.classList.add('open'));
      main.querySelectorAll('.toggle-hint').forEach(h => h.textContent = T('点击收起 ▴'));
    };
    const collapseAll = document.getElementById('collapseAll');
    if (collapseAll) collapseAll.onclick = () => {
      main.querySelectorAll('.qa-card').forEach(c => c.classList.remove('open'));
      main.querySelectorAll('.toggle-hint').forEach(h => h.textContent = T('点击展开答案 ▾'));
    };
    const hideKnown = document.getElementById('hideKnown');
    if (hideKnown) hideKnown.onclick = () => {
      const hidden = hideKnown.dataset.on === '1';
      main.querySelectorAll('.qa-card').forEach(c => {
        if (hidden) c.style.display = '';
        else if (cardProgress[c.dataset.card] === 'known') c.style.display = 'none';
      });
      hideKnown.dataset.on = hidden ? '' : '1';
      hideKnown.textContent = hidden ? '隐藏已掌握' : T('显示全部');
    };
  }

  // ---------- 面试中心 ----------
  const IQ = window.__INTERVIEW__ || { categories: [], questions: [] };
  const IQ_BY_ID = {};
  const IQ_NO = {};
  IQ.questions.forEach((q, i) => { IQ_BY_ID[q.id] = q; IQ_NO[q.id] = i + 1; });

  // 「原理讲解」：按题号关联原理笔记里的详细版讲解（双版本的详细版）
  const PRINCIPLE_DETAIL = window.__PRINCIPLE_DETAIL__ || {};
  function principleFor(q) { return PRINCIPLE_DETAIL[String(q.no)] || null; }
  // 标题上的「有原理讲解」小徽章（折叠状态也能一眼看出）
  function principleFlag(q) { return principleFor(q) ? '<span class="iq-pflag" title="这题有原理讲解，展开后可看透">📖 原理</span>' : ''; }
  // 生成可折叠的原理讲解区块（有详细版才返回）
  function principleBlock(q) {
    const d = principleFor(q);
    if (!d) return '';
    return `<div class="iq-principle">
      <button class="iq-principle-toggle" data-principle-toggle>
        ${ico('book')} <span>原理讲解 · 展开看透</span>
        <span class="iq-principle-arrow">▾</span>
      </button>
      <div class="iq-principle-src">来自《${escapeHtml(d.source)}》</div>
      <div class="iq-principle-body" data-principle-body hidden>
        <div class="iq-principle-pr">关联原理：${escapeHtml(d.principle)}</div>
        <div class="md-body">${renderMD(d.detail).html}</div>
      </div>
    </div>`;
  }
  // 绑定原理讲解的展开/收起（作用域内所有 toggle）
  function bindPrinciple(scope) {
    scope.querySelectorAll('[data-principle-toggle]').forEach(btn => {
      btn.onclick = e => {
        e.stopPropagation();
        const box = btn.closest('.iq-principle');
        const body = box.querySelector('[data-principle-body]');
        const open = body.hidden;
        body.hidden = !open;
        box.classList.toggle('open', open);
        btn.querySelector('.iq-principle-arrow').textContent = open ? '▴' : '▾';
        btn.querySelector('span').textContent = open ? '原理讲解 · 收起' : T('原理讲解 · 展开看透');
      };
    });
  }
  const IQ_COLORS = {
    order: '#0969da', match: '#8250df', perp: '#cf222e', funding: '#bf8700',
    account: '#1a7f37', idem: '#953800', consistency: '#6e7781', ops: '#1b7c83',
    chain: '#0550ae', 'chain-eng': '#0a7ea4', go: '#00add8', dist: '#9a6700', behavior: '#bf3989',
  };
  const IQ_LV = ['', T('基础'), T('进阶'), T('深水')];
  // 新题库无难度标注（level=0），此时不渲染徽章
  const iqLevelTag = q => (q.level && IQ_LV[q.level]) ? `<span class="iq-lv lv-${q.level}">${IQ_LV[q.level]}</span>` : '';
  let iqFilter = { cat: 'all', state: 'all', kw: '' };
  let iqKwTimer = null;
  let iqComposing = false;
  let iqSession = null;

  function iqStats() {
    const total = IQ.questions.length;
    const known = IQ.questions.filter(q => iqProgress[q.id] === 'known').length;
    const review = IQ.questions.filter(q => iqProgress[q.id] === 'review').length;
    return { total, known, review, todo: total - known - review, pct: total ? Math.round(known / total * 100) : 0 };
  }

  function iqFiltered() {
    const kw = iqFilter.kw.trim().toLowerCase();
    return IQ.questions.filter(q => {
      if (iqFilter.cat !== 'all' && q.cat !== iqFilter.cat) return false;
      const st = iqProgress[q.id] || 'todo';
      if (iqFilter.state !== 'all' && st !== iqFilter.state) return false;
      if (kw) {
        const hay = (q.q + ' ' + q.tags.join(' ') + ' ' + q.catName + ' ' + q.a).toLowerCase();
        if (!hay.includes(kw)) return false;
      }
      return true;
    });
  }

  function iqCardHtml(q) {
    const st = iqProgress[q.id] || 'todo';
    const stTag = st === 'known' ? '<span class="iq-st known">已掌握</span>'
      : st === 'review' ? '<span class="iq-st review">待复习</span>' : '';
    const hotTag = q.hot === 2 ? '<span class="iq-hot hot-2">🔥 必问</span>'
      : q.hot === 1 ? '<span class="iq-hot hot-1">⭐ 高频</span>' : '';
    return `<div class="iq-card ${st} ${q.hot ? 'hot-' + q.hot : ''}" data-qid="${q.id}">
      <div class="iq-q" data-toggle="1">
        <span class="iq-num">${IQ_NO[q.id]}</span>
        <span class="iq-qtext">${hotTag}${escapeHtml(q.q)}${principleFlag(q)}</span>
        <span class="iq-badges">
          ${iqLevelTag(q)}${stTag}
        </span>
        <span class="iq-hint">展开 ▾</span>
      </div>
      <div class="iq-a"></div>
    </div>`;
  }

  function iqExpandCard(card) {
    const q = IQ_BY_ID[card.dataset.qid];
    if (!q) return;
    const aEl = card.querySelector('.iq-a');
    if (!aEl.dataset.rendered) {
      const { html } = renderMD(q.a);
      const tagsHtml = q.tags && q.tags.length
        ? `<div class="iq-tags">${q.tags.map(t => `<span class="iq-tag">${escapeHtml(t)}</span>`).join('')}</div>`
        : '';
      aEl.innerHTML = `${tagsHtml}
        ${html}
        ${principleBlock(q)}
        <div class="iq-actions">
          <button class="btn small" data-set="known">${ico('check')} 已掌握</button>
          <button class="btn small" data-set="review">${ico('refresh')} 再看</button>
          <button class="btn small" data-set="clear">清除</button>
        </div>`;
      aEl.dataset.rendered = '1';
      bindPrinciple(aEl);
      aEl.querySelectorAll('[data-set]').forEach(btn => {
        btn.onclick = e => {
          e.stopPropagation();
          iqSetState(q.id, btn.dataset.set);
          card.classList.toggle('known', btn.dataset.set === 'known');
          card.classList.toggle('review', btn.dataset.set === 'review');
          const badge = card.querySelector('.iq-st');
          if (badge) badge.remove();
          if (btn.dataset.set !== 'clear') {
            const span = document.createElement('span');
            span.className = 'iq-st ' + (btn.dataset.set === 'known' ? 'known' : 'review');
            span.textContent = btn.dataset.set === 'known' ? '已掌握' : T('待复习');
            card.querySelector('.iq-badges').appendChild(span);
          }
        };
      });
    }
    card.classList.add('open');
    card.querySelector('.iq-hint').textContent = T('收起 ▴');
  }

  function iqCollapseCard(card) {
    card.classList.remove('open');
    card.querySelector('.iq-hint').textContent = T('展开 ▾');
  }

  function iqSetState(qid, v) {
    if (v === 'clear') delete iqProgress[qid]; else iqProgress[qid] = v;
    saveIQ();
    const s = iqStats();
    const el = document.getElementById('iqProgressText');
    if (el) el.innerHTML = `已掌握 <b>${s.known}</b> / ${s.total} 道 · 待复习 <b>${s.review}</b> 道`;
    const bar = document.getElementById('iqProgressBar');
    if (bar) bar.style.width = s.pct + '%';
    const pctEl = document.querySelector('.iq-big-num');
    if (pctEl) pctEl.innerHTML = s.pct + '<span>%</span>';
  }

  function focusIQCard(qid) {
    const card = main.querySelector(`.iq-card[data-qid="${qid}"]`);
    if (!card) return;
    if (!card.classList.contains('open')) iqExpandCard(card);
    card.classList.add('iq-jump-hl');
    setTimeout(() => card.scrollIntoView({ behavior: 'smooth', block: 'center' }), 60);
  }

  function renderInterview() {
    // 切换筛选会重建整个面板：先把当前输入框里还没经防抖生效的内容同步过来，并取消旧定时器
    const prevInput = document.getElementById('iqSearch');
    if (prevInput && main.contains(prevInput)) iqFilter.kw = prevInput.value;
    clearTimeout(iqKwTimer);
    iqKwTimer = null;
    iqComposing = false;
    main.classList.add('iq-active');
    const s = iqStats();
    // 各专题掌握进度（看板用）
    const catStats = IQ.categories.map(c => {
      const qs = IQ.questions.filter(q => q.cat === c.id);
      const kn = qs.filter(q => iqProgress[q.id] === 'known').length;
      return { id: c.id, name: c.name, total: qs.length, known: kn, pct: qs.length ? Math.round(kn / qs.length * 100) : 0 };
    });
    const stChips = [['all', T('全部')], ['todo', T('未掌握')], ['known', T('已掌握')], ['review', T('待复习')]]
      .map(([v, l]) => `<button class="iq-chip sm ${iqFilter.state === v ? 'active' : ''}" data-st="${v}">${l}</button>`).join('');

    main.innerHTML = `<div class="main-inner iq-wrap">
      <div class="iq-dash">
        <div class="iq-dash-top">
          <div class="iq-dash-intro">
            <h1>${ico('quiz')}面试中心</h1>
            <p>交易系统面试 ${s.total} 问 · ${IQ.categories.length} 个专题。先自己开口答，再展开对照；掌握度记在本地。</p>
          </div>
        </div>
        <div class="iq-stat-line"><b>${s.total}</b> 题 <span class="sep">·</span> 已掌握 <b class="known">${s.known}</b> <span class="sep">·</span> 待复习 <b class="review">${s.review}</b> <span class="sep">·</span> 未开始 <b>${s.todo}</b></div>
        <div class="iq-catgrid">
          ${catStats.map(c => `<button class="iq-catstat ${iqFilter.cat === c.id ? 'active' : ''}" data-cat="${c.id}" title="筛选：${c.name}">
            <div class="iq-catstat-top"><span class="iq-dot" style="background:${IQ_COLORS[c.id] || '#57606a'}"></span><span class="iq-catstat-name">${c.name}</span><span class="iq-catstat-n">${c.known}/${c.total}</span></div>
            <div class="iq-catstat-bar"><i style="width:${c.pct}%;background:${IQ_COLORS[c.id] || '#57606a'}"></i></div>
          </button>`).join('')}
        </div>
      </div>

      <div class="iq-toolbar">
        <div class="iq-toolbar-2">
          <div class="iq-chip-row">${stChips}</div>
          <span style="flex:1"></span>
          <input class="iq-search" id="iqSearch" type="text" placeholder="搜题目 / 标签…" value="${escapeHtml(iqFilter.kw)}">
          <button class="btn small primary" id="iqMockBtn">🎲 模拟面试</button>
        </div>
      </div>

      <div id="iqList"></div>
    </div>`;

    renderIQList();

    main.querySelectorAll('[data-cat]').forEach(el => {
      el.onclick = () => {
        // 点已选中的专题则取消筛选，恢复全部（替代原来的「全部」按钮）
        iqFilter.cat = (iqFilter.cat === el.dataset.cat) ? 'all' : el.dataset.cat;
        renderInterview();
      };
    });
    main.querySelectorAll('[data-st]').forEach(el => {
      el.onclick = () => { iqFilter.state = el.dataset.st; renderInterview(); };
    });
    const kw = document.getElementById('iqSearch');
    const applyKw = () => { iqFilter.kw = kw.value; renderIQList(); };
    // 中文输入法组词期间不触发筛选，避免拼音串把列表打得乱跳
    kw.oncompositionstart = () => { iqComposing = true; clearTimeout(iqKwTimer); };
    kw.oncompositionend = () => { iqComposing = false; clearTimeout(iqKwTimer); applyKw(); };
    kw.oninput = () => {
      if (iqComposing) return;
      clearTimeout(iqKwTimer);
      iqKwTimer = setTimeout(applyKw, 220);
    };
    kw.onkeydown = e => { if (e.key === 'Enter') { clearTimeout(iqKwTimer); applyKw(); } };
    document.getElementById('iqMockBtn').onclick = () => startMock(10);
    // 从全站搜索结果跳转过来：若当前筛选挡住了目标题，先重置筛选再定位展开
    if (pendingIQJump) {
      const qid = pendingIQJump; pendingIQJump = null;
      if (!main.querySelector(`.iq-card[data-qid="${qid}"]`)) {
        iqFilter = { cat: 'all', state: 'all', kw: '' };
        kw.value = '';
        renderInterview();
      }
      focusIQCard(qid);
    }
  }

  function renderIQList() {
    const list = iqFiltered();
    const box = document.getElementById('iqList');
    if (!box) return;
    const hasFilter = iqFilter.cat !== 'all' || iqFilter.state !== 'all' || !!iqFilter.kw;
    const clearBtn = hasFilter ? '<button class="btn small" id="iqClearFilter">清除筛选</button>' : '';
    if (!list.length) {
      box.innerHTML = `<div class="iq-empty">没有匹配的题目 🤷 试试换个关键词 ${clearBtn}</div>`;
    } else {
      const byCat = {};
      list.forEach(q => { (byCat[q.cat] = byCat[q.cat] || []).push(q); });

      const groups = IQ.categories.filter(c => byCat[c.id]).map(c => {
        const qs = byCat[c.id];
        const known = qs.filter(q => iqProgress[q.id] === 'known').length;
        return `<section class="iq-group">
          <div class="iq-group-head">
            <span class="iq-dot" style="background:${IQ_COLORS[c.id] || '#57606a'}"></span>
            <h2>${c.name}</h2>
            <span class="iq-group-desc">${escapeHtml(c.desc)}</span>
            <span class="iq-group-count">${known} / ${qs.length}</span>
          </div>
          <div class="iq-list">${qs.map(iqCardHtml).join('')}</div>
        </section>`;
      }).join('');

      box.innerHTML = `<div class="iq-list-head">
          <span>共 <b>${list.length}</b> 道题</span>
          ${clearBtn}
          <span style="flex:1"></span>
          <button class="btn small" id="iqExpandAll">展开可见</button>
          <button class="btn small" id="iqCollapseAll">全部收起</button>
        </div>${groups}`;
    }

    const clearEl = document.getElementById('iqClearFilter');
    if (clearEl) clearEl.onclick = () => {
      iqFilter = { cat: 'all', state: 'all', kw: '' };
      const inp = document.getElementById('iqSearch');
      if (inp) inp.value = '';
      renderInterview();
    };
    if (!list.length) return;

    box.querySelectorAll('.iq-card').forEach(card => {
      card.querySelector('[data-toggle]').onclick = () => {
        if (card.classList.contains('open')) iqCollapseCard(card); else iqExpandCard(card);
      };
    });
    document.getElementById('iqExpandAll').onclick = () => {
      box.querySelectorAll('.iq-card').forEach(iqExpandCard);
      toast('已展开，慢慢看 👀');
    };
    document.getElementById('iqCollapseAll').onclick = () => {
      box.querySelectorAll('.iq-card').forEach(iqCollapseCard);
    };
    // 动态重渲染后同步英文化，避免搜索后列表文案退回中文
    if (window.I18N && window.I18N.localizeDOM) window.I18N.localizeDOM(box);
  }

  // ---- 模拟面试 ----
  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  // 计时辅助
  const fmtMs = ms => {
    const s = Math.floor(ms / 1000);
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  };
  let mockTimerInt = null;

  function startMock(n) {
    const pool = iqFiltered();
    if (!pool.length) { toast('当前筛选下没有题目'); return; }
    // 错题优先：之前标「要复习」的题先抽，剩下从其它题随机补齐
    const shuffled = shuffle(pool.slice());
    const wrong = shuffled.filter(q => iqProgress[q.id] === 'review');
    const rest = shuffled.filter(q => iqProgress[q.id] !== 'review');
    const list = wrong.slice(0, n).concat(rest.slice(0, Math.max(0, n - wrong.length)));
    iqSession = { list, idx: 0, revealed: false, known: 0, review: 0,
      startTs: Date.now(), qTs: Date.now(), times: [], wrongFirst: wrong.length };
    openMock();
  }

  function openMock() {
    let el = document.getElementById('iqMock');
    if (!el) {
      el = document.createElement('div');
      el.id = 'iqMock';
      el.className = 'iq-mock';
      document.body.appendChild(el);
    }
    el.classList.add('show');
    document.body.classList.add('iq-mock-open');
    renderMock();
  }

  function closeMock() {
    clearInterval(mockTimerInt);
    const el = document.getElementById('iqMock');
    if (el) el.classList.remove('show');
    document.body.classList.remove('iq-mock-open');
    iqSession = null;
  }

  function renderMock() {
    const el = document.getElementById('iqMock');
    if (!el || !iqSession) return;
    const s = iqSession;

    if (s.idx >= s.list.length) {
      const total = s.list.length;
      const score = Math.round(s.known / total * 100);
      const elapsed = Date.now() - s.startTs;
      const answered = s.times.length;
      const avg = answered ? elapsed / answered : 0;
      clearInterval(mockTimerInt);
      el.innerHTML = `<div class="iqm-inner iqm-done">
        <div class="iqm-done-emoji">${score >= 80 ? '🎉' : score >= 50 ? '💪' : '📚'}</div>
        <h2>本轮 ${total} 题完成</h2>
        <div class="iqm-score">${score}<span>%</span></div>
        <div class="iqm-done-row">
          <span class="stat-pill">${ico('check')} 会了 <b>${s.known}</b></span>
          <span class="stat-pill">${ico('refresh')} 要复习 <b>${s.review}</b></span>
          <span class="stat-pill">⏭ 跳过 <b>${total - s.known - s.review}</b></span>
        </div>
        <div class="iqm-done-row iqm-time-row">
          <span class="stat-pill">${ico('clock')} 总用时 <b>${fmtMs(elapsed)}</b></span>
          <span class="stat-pill">平均每题 <b>${fmtMs(avg)}</b></span>
          ${s.wrongFirst ? `<span class="stat-pill">${ico('path')} 优先复考错题 <b>${Math.min(s.wrongFirst, total)}</b> 道</span>` : ''}
        </div>
        <p class="iqm-done-tip">${score >= 80 ? '状态不错，可以挑战更难的题或者去复习项目拆解。' : score >= 50 ? '基本掌握，把「要复习」的那几道再刷一遍。' : '别急，先回到对应章节把笔记读一遍再来。'}</p>
        <div class="iqm-done-btns">
          <button class="btn primary" data-mock="again">再来一轮</button>
          <button class="btn" data-mock="close">返回题库</button>
        </div>
      </div>`;
      el.querySelector('[data-mock="again"]').onclick = () => startMock(s.list.length >= 10 ? 10 : s.list.length);
      el.querySelector('[data-mock="close"]').onclick = closeMock;
      return;
    }

    const q = s.list[s.idx];
    const st = iqProgress[q.id] || 'todo';
    el.innerHTML = `<div class="iqm-inner">
      <div class="iqm-head">
        <span class="iqm-progress">第 <b>${s.idx + 1}</b> / ${s.list.length} 题</span>
        <div class="iqm-bar"><div style="width:${s.idx / s.list.length * 100}%"></div></div>
        <span class="iqm-timer" id="iqmTimer">${ico('clock')} ${fmtMs(Date.now() - s.startTs)}</span>
        ${st === 'known' ? '<span class="iqm-flag">已掌握</span>' : st === 'review' ? '<span class="iqm-flag review">待复习</span>' : ''}
        <button class="iqm-close" data-mock="close" title="退出（Esc）">✕</button>
      </div>
      <div class="iqm-body">
        <div class="iqm-meta">
          <span class="iq-dot" style="background:${IQ_COLORS[q.cat] || '#57606a'}"></span>
          <span>${q.catName}</span>
          ${iqLevelTag(q)}
          ${q.hot === 2 ? '<span class="iq-hot hot-2">🔥 必问</span>' : q.hot === 1 ? '<span class="iq-hot hot-1">⭐ 高频</span>' : ''}
          ${q.tags.slice(0, 3).map(t => `<span class="iq-tag">${escapeHtml(t)}</span>`).join('')}
        </div>
        <h2 class="iqm-q">${escapeHtml(q.q)}${principleFlag(q)}</h2>
        ${s.revealed
          ? `<div class="iqm-a">${renderMD(q.a).html}${principleBlock(q)}</div>`
          : `<div class="iqm-tip">先在脑子里过一遍答案，能讲出 70% 就算过。再点「显示答案」对照。</div>`}
      </div>
      <div class="iqm-foot">
        ${s.revealed
          ? `<button class="btn small" data-mock="known">${ico('check')} 会了</button>
             <button class="btn small" data-mock="review">${ico('refresh')} 要复习</button>
             <span style="flex:1"></span>
             <button class="btn primary" data-mock="next">下一题 →</button>`
          : `<button class="btn primary big" data-mock="reveal">显示答案（空格）</button>
             <button class="btn small" data-mock="skip">跳过</button>`}
      </div>
    </div>`;

    clearInterval(mockTimerInt);
    mockTimerInt = setInterval(() => {
      const t = document.getElementById('iqmTimer');
      if (t && iqSession) t.innerHTML = ico('clock') + ' ' + fmtMs(Date.now() - iqSession.startTs);
    }, 1000);

    bindPrinciple(el);
    el.querySelectorAll('[data-mock]').forEach(btn => {
      btn.onclick = () => {
        const act = btn.dataset.mock;
        if (act === 'close') return closeMock();
        if (act === 'reveal') { iqSession.revealed = true; return renderMock(); }
        if (act === 'skip' || act === 'next') {
          iqSession.times.push(Date.now() - iqSession.qTs);
          iqSession.qTs = Date.now();
          iqSession.idx++; iqSession.revealed = false; return renderMock();
        }
        if (act === 'known' || act === 'review') {
          iqSession.times.push(Date.now() - iqSession.qTs);
          iqSession.qTs = Date.now();
          iqSetState(q.id, act);
          if (act === 'known') iqSession.known++; else iqSession.review++;
          iqSession.idx++; iqSession.revealed = false;
          return renderMock();
        }
      };
    });
  }

  document.addEventListener('keydown', e => {
    const el = document.getElementById('iqMock');
    if (!el || !el.classList.contains('show') || !iqSession) return;
    if (e.key === 'Escape') { e.preventDefault(); closeMock(); return; }
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (!iqSession.revealed) { iqSession.revealed = true; renderMock(); }
    }
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      iqSession.idx++; iqSession.revealed = false; renderMock();
    }
  });

  // ---------- 搜索 ----------
  // 搜索结果里的分类中文名
  function chapterLabel(chId) {
    if (chId === 'principles') return T('原理笔记');
    const ch = C.meta.chapters.find(c => c.id === chId);
    return ch ? `阶段 ${ch.num} · ${ch.title}` : chId;
  }
  function mdToText(md) {
    return String(md || '')
      .replace(/```[sS]*?```/g, m => m.replace(/```w*/g, ' '))
      .replace(/<[^>]+>/g, ' ')
      .replace(/[#>*_`|[]()]/g, ' ')
      .replace(/\s+/g,' ');
  }
  function snippetOf(text, q, kw) {
    const idx = text.toLowerCase().indexOf(kw);
    let snip = idx >= 0 ? text.slice(Math.max(0, idx - 60), idx + 100) : text.slice(0, 120);
    snip = escapeHtml(snip.replace(/\s+/g, ' '));
    return snip.replace(new RegExp(escapeReg(escapeHtml(q)), 'gi'), m => `<mark>${m}</mark>`);
  }
  function renderSearch(q) {
    q = q.trim();
    if (!q) { main.innerHTML = T('<div class="main-inner"><p>输入关键词开始搜索</p></div>'); return; }
    const kw = q.toLowerCase();
    const docResults = [];
    C.searchIndex.forEach(d => {
      const inTitle = d.title.toLowerCase().includes(kw);
      const idx = d.text.toLowerCase().indexOf(kw);
      if (inTitle || idx >= 0) {
        const snippet = idx >= 0 ? d.text.slice(Math.max(0, idx - 60), idx + 100).replace(/\s+/g,' ') : d.text.slice(0, 120).replace(/\s+/g,' ');
        const safe = escapeHtml(snippet).replace(new RegExp(escapeReg(escapeHtml(q)), 'gi'), m => `<mark>${m}</mark>`);
        docResults.push({ html: `<div class="search-result" data-go="doc/${d.id}" role="link" tabindex="0">
        <div class="sr-chapter">${inTitle ? '标题命中' : '内容命中'} · ${escapeHtml(chapterLabel(d.chapter))}</div>
        <div class="sr-title">${escapeHtml(d.title)}</div>
        <div class="sr-snippet">…${safe}…</div>
      </div>` });
      }
    });
    // 复习卡片
    const cardResults = C.cards.filter(c => (c.q || '').toLowerCase().includes(kw) || (c.a || '').toLowerCase().includes(kw)).map(c => {
      const inQ = (c.q || '').toLowerCase().includes(kw);
      return `<div class="search-result" data-go="cards/${c.docId}" role="link" tabindex="0">
        <div class="sr-chapter">${inQ ? '问题命中' : '答案命中'} · 复习卡片 · ${escapeHtml(chapterLabel(c.chapter))}</div>
        <div class="sr-title">${escapeHtml(c.q)}</div>
        <div class="sr-snippet">…${snippetOf(mdToText(c.a), q, kw)}…</div>
      </div>`;
    });
    // 面试题
    const iqResults = IQ.questions.filter(x => (x.q || '').toLowerCase().includes(kw) || (x.a || '').toLowerCase().includes(kw) || (x.tags || []).some(t => String(t).toLowerCase().includes(kw))).map(x => {
      const inQ = (x.q || '').toLowerCase().includes(kw);
      return `<div class="search-result" data-iq-jump="${x.id}" role="link" tabindex="0">
        <div class="sr-chapter">${inQ ? '题目命中' : '答案命中'} · 面试中心 · ${escapeHtml(x.catName || '')}</div>
        <div class="sr-title">${IQ_NO[x.id]}. ${escapeHtml(x.q)}</div>
        <div class="sr-snippet">…${snippetOf(mdToText(x.a), q, kw)}…</div>
      </div>`;
    });
    const total = docResults.length + cardResults.length + iqResults.length;
    const section = (label, arr) => arr.length ? `<div class="search-group-label">${label}<span>${arr.length}</span></div>${arr.join('')}` : '';
    main.innerHTML = `<div class="main-inner">
      <h1 style="font-size:22px;margin-bottom:4px">搜索“${escapeHtml(q)}”</h1>
      <p style="color:var(--text-dim);margin-bottom:18px">共找到 ${total} 条结果：文档 ${docResults.length} 篇 · 复习卡片 ${cardResults.length} 张 · 面试题 ${iqResults.length} 道</p>
      ${section('文档', docResults.map(r => r.html))}
      ${section('复习卡片', cardResults)}
      ${section('面试题', iqResults)}
      ${total ? '' : '<p>没有找到相关内容 🤷</p>'}
    </div>`;
    main.querySelectorAll('[data-go]').forEach(el => {
      el.onclick = () => { location.hash = '#/' + el.dataset.go; };
    });
    main.querySelectorAll('[data-iq-jump]').forEach(el => {
      el.onclick = () => { pendingIQJump = el.dataset.iqJump; if (location.hash === '#/interview') route(); else location.hash = '#/interview'; };
    });
  }
  let pendingIQJump = null;

  function escapeReg(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  // ---------- 搜索框 ----------
  const searchInput = document.getElementById('searchInput');
  let searchTimer;
  searchInput.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      const v = searchInput.value.trim();
      if (v) location.hash = '#/search/' + encodeURIComponent(v);
      else location.hash = '#/home';
    }, 350);
  });
  searchInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      const v = searchInput.value.trim();
      if (v) location.hash = '#/search/' + encodeURIComponent(v);
    }
  });


  // ---------- 学习进度总览 / 导出 / 导入 ----------
  const LS_KEYS = { docs: LS_DOC, cards: LS_CARD, path: LS_PATH, iq: LS_IQ };
  function overallProgress() {
    const docIds = C.docs.map(d => d.id);
    const docsRead = docIds.filter(id => docProgress[id]).length;
    const cardsKnown = C.cards.filter(c => cardProgress[c.id] === 'known').length;
    const pathDone = LP.steps.filter(st => pathProgress[st.id] === 'done').length;
    const iqKnown = IQ.questions.filter(q => iqProgress[q.id] === 'known').length;
    const parts = [
      { key: 'path', name: T('学习路径'), done: pathDone, total: LP.steps.length, unit: T('步'), weight: 0.5 },
      { key: 'docs', name: T('文档阅读'), done: docsRead, total: docIds.length, unit: T('篇'), weight: 0.2 },
      { key: 'cards', name: T('复习卡片'), done: cardsKnown, total: C.cards.length, unit: T('张'), weight: 0.15 },
      { key: 'iq', name: T('面试题'), done: iqKnown, total: IQ.questions.length, unit: T('道'), weight: 0.15 },
    ].map(p => ({ ...p, pct: p.total ? Math.round(p.done / p.total * 100) : 0 }));
    const pct = Math.round(parts.reduce((a, p) => a + p.weight * (p.total ? p.done / p.total : 0), 0) * 100);
    return { parts, pct };
  }
  function updateTopbarProgress() {
    const pctEl = document.getElementById('topbarPct'), barEl = document.getElementById('topbarBar');
    const { pct } = overallProgress();
    if (pctEl) pctEl.textContent = pct + '%';
    const prog = document.querySelector('.topbar-progress');
    if (prog && pctEl) {
    }
    if (barEl) barEl.style.width = pct + '%';
  }
  function renderProgress() {
    const { parts, pct } = overallProgress();
    main.innerHTML = `<div class="main-inner progress-page">
      <div class="path-header">
        <div class="path-header-left">
          <h1>${ico('check')}学习进度总览</h1>
          <p>整体进度 = 学习路径 50% + 文档阅读 20% + 复习卡片 15% + 面试题 15%。进度保存在当前浏览器中，可以导出为文件备份，或在其它设备导入。</p>
        </div>
        <div class="pg-overall"><b>${pct}</b><span>%</span><small>整体进度</small></div>
      </div>
      <div class="pg-grid">
        ${parts.map(p => `<div class="pg-card">
          <div class="pg-card-top"><span>${p.name}</span><b>${p.pct}%</b></div>
          <div class="progress-bar"><div style="width:${p.pct}%"></div></div>
          <div class="pg-card-sub">${p.done} / ${p.total} ${p.unit}</div>
        </div>`).join('')}
      </div>
      <div class="pg-actions">
        <button class="btn primary" id="pgExport">导出进度文件</button>
        <button class="btn" id="pgImport">导入进度文件</button>
        <button class="btn" id="pgReset">重置全部进度</button>
        <input type="file" id="pgFile" accept="application/json,.json" hidden>
      </div>
      <p class="pg-tip">导入会覆盖当前浏览器里的进度，导入前建议先导出一份备份。</p>
    </div>`;
    document.getElementById('pgExport').onclick = exportProgress;
    document.getElementById('pgImport').onclick = () => document.getElementById('pgFile').click();
    document.getElementById('pgFile').onchange = e => { const f = e.target.files && e.target.files[0]; if (f) importProgress(f); e.target.value = ''; };
    document.getElementById('pgReset').onclick = resetAllProgress;
  }
  function exportProgress() {
    const data = {
      app: 'blockchain-review-site', version: 1, exportedAt: new Date().toISOString(),
      docs: docProgress, cards: cardProgress, path: pathProgress, interview: iqProgress, pathStrict,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `共识笔记-学习进度-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast('进度文件已导出');
  }
  function importProgress(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        if (!data || typeof data !== 'object' || !['docs', 'cards', 'path', 'interview'].some(k => data[k] && typeof data[k] === 'object')) {
          throw new Error(T('格式不正确'));
        }
        if (!confirm(T('导入会覆盖当前的阅读进度、卡片、学习路径和面试题记录，确定继续吗？'))) return;
        docProgress = data.docs && typeof data.docs === 'object' ? data.docs : {};
        cardProgress = data.cards && typeof data.cards === 'object' ? data.cards : {};
        pathProgress = data.path && typeof data.path === 'object' ? data.path : {};
        iqProgress = data.interview && typeof data.interview === 'object' ? data.interview : {};
        if (typeof data.pathStrict === 'boolean') pathStrict = data.pathStrict;
        saveDoc(); saveCard(); savePath(); saveIQ();
        toast('进度已导入 ✅');
        route(); updateTopbarProgress();
      } catch (e) {
        alert('导入失败：文件不是有效的进度文件。');
      }
    };
    reader.readAsText(file);
  }
  function resetAllProgress() {
    if (confirm(T('确定清空所有阅读进度、卡片掌握、面试题标记与学习路径记录吗？此操作无法撤销，建议先导出备份。'))) {
      localStorage.removeItem(LS_DOC);
      localStorage.removeItem(LS_CARD);
      localStorage.removeItem(LS_PATH);
      localStorage.removeItem(LS_IQ);
      docProgress = {}; cardProgress = {}; pathProgress = {}; iqProgress = {};
      toast('进度已重置');
      route();
      updateTopbarProgress();
    }
  }

  // ---------- 重置 ----------
  document.getElementById('resetBtn').onclick = resetAllProgress;

  // ---------- 语言切换 ----------
  const langBtn = document.getElementById('langToggle');
  if (langBtn) langBtn.onclick = () => window.I18N.toggle();

  document.getElementById('buildDate').textContent = T('更新于 ') + C.meta.builtAt;

  // ---------- 侧栏折叠 ----------
  const appEl = document.getElementById('app');
  const navToggle = document.getElementById('navToggle');
  function applyNavCollapsed() {
    appEl.classList.toggle('nav-collapsed', navCollapsed);
    navToggle.textContent = navCollapsed ? '›' : '‹';
    const tip = navCollapsed ? '展开侧边栏' : T('收起侧边栏');
    navToggle.title = tip;
    navToggle.setAttribute('aria-label', tip);
  }
  navToggle.onclick = () => {
    navCollapsed = !navCollapsed;
    localStorage.setItem(LS_NAV_COLLAPSED, navCollapsed ? '1' : '0');
    applyNavCollapsed();
  };
  applyNavCollapsed();


  // ---------- 键盘可达 ----------
  // 可点击的 div / span 补上 role、tabindex，并支持 Enter / 空格触发点击
  const CLICKABLE_SEL = '.nav-chapter-head, .nav-group[data-group], .nav-doc, .doc-chip, .chapter-card, .qa-q, .iq-q, .mode-seg span, .pr-doc, .path-cta, .search-result, .pager-btn, .brand, [data-go], [data-goto]';
  function enhanceA11y(root) {
    if (!root || !root.querySelectorAll) return;
    root.querySelectorAll(CLICKABLE_SEL).forEach(el => {
      if (el.matches('button, a, input, select, textarea')) return;
      if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0');
      if (!el.hasAttribute('role')) el.setAttribute('role', el.matches('.qa-q, .iq-q, .nav-chapter-head[data-toggle], [data-toggle-course], .nav-group[data-group]') ? 'button' : 'link');
    });
  }
  document.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const el = e.target;
    if (!el || !el.matches || el.matches('button, a, input, select, textarea')) return;
    if (el.getAttribute('tabindex') === '0' && el.hasAttribute('role')) {
      e.preventDefault();
      el.click();
    }
  });
  const progressBtn = document.getElementById('progressBtn');
  if (progressBtn) progressBtn.onclick = () => { location.hash = '#/progress'; };
  const topbarProgress = document.querySelector('.topbar-progress');
  if (topbarProgress) {
    topbarProgress.style.cursor = 'pointer';
    topbarProgress.setAttribute('role', 'link');
    topbarProgress.setAttribute('tabindex', '0');
    topbarProgress.onclick = () => { location.hash = '#/progress'; };
  }

  window.addEventListener('hashchange', route);
  route();
  updateTopbarProgress();
  enhanceA11y(document.body);
})();
