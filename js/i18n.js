/* 共识笔记 · 中英双语语言层
 * 语言状态持久化到 localStorage；切换语言时整页重载，按语言加载对应数据文件。
 * t(s) 以中文原文为 key 查英文，未命中则原样返回（中文），保证渐进降级不会白屏。
 */
(function (w) {
  var LS_LANG = 'bcr_lang_v1';

  function getLang() {
    try { var l = localStorage.getItem(LS_LANG); if (l === 'en' || l === 'zh') return l; } catch (e) {}
    return 'zh';
  }
  function setLang(l) {
    l = (l === 'en') ? 'en' : 'zh';
    try { localStorage.setItem(LS_LANG, l); } catch (e) {}
    return l;
  }

  // 中文原文 -> 英文。覆盖 UI 文案、状态、提示、按钮、章节名。
  var DICT = {
    // 品牌与顶栏
    '共识笔记': 'Consensus Notes',
    '共识笔记 · 区块链开发学习中心': 'Consensus Notes · Blockchain Dev Learning Center',
    '零基础从「阶段 0 · 区块链基础」和原理动画开始，再沿学习路径依次学习 Go 后端、Solidity 智能合约、Go-Ethereum 后端实战、合约实战与项目拆解；配合复习卡片和面试题库自测，在工具箱里动手验证。原理笔记按主题沉淀底层原理，方便随时翻查。': 'Start from scratch with "Stage 0 · Blockchain Basics" and the animation lab, then follow the path through Go backend, Solidity smart contracts, Go-Ethereum backend, contract practice and project breakdown. Self-test with flashcards and the interview bank, verify hands-on in the toolkit. Principle notes collect underlying concepts by topic for quick reference.',
    'Blockchain Dev Learning Center': 'Blockchain Dev Learning Center',
    '回到首页': 'Back to home',
    '搜索笔记 / 概念…': 'Search notes / concepts…',
    '搜索': 'Search',
    '整体进度：学习路径 50% + 文档 20% + 卡片 15% + 面试题 15%': 'Overall progress: Learning Path 50% + Docs 20% + Cards 15% + Interview 15%',
    '切换深色 / 浅色主题': 'Switch dark / light theme',
    '切换到浅色主题': 'Switch to light theme',
    '切换到深色主题': 'Switch to dark theme',
    '切换到深色科技主题': 'Switch to dark theme',
    '收起侧边栏': 'Collapse sidebar',
    '展开侧边栏': 'Expand sidebar',
    '查看学习进度总览、导出或导入进度': 'View progress overview, export or import progress',
    '清空阅读进度与卡片记录': 'Clear reading progress and card records',
    '进度总览': 'Progress',
    '重置进度': 'Reset progress',
    '更新于': 'Updated',
    '中文': '中文',
    'English': 'English',
    '切换语言': 'Switch language',

    // 侧栏导航
    '学习中心': 'Home',
    '学习路径': 'Learning Path',
    '原理动画': 'Animation Lab',
    '原理笔记': 'Principle Notes',
    '面试中心': 'Interview Center',
    '工具箱': 'Toolkit',
    '实战项目': 'Hands-on projects',
    '课程阶段': 'Course stages',
    '工具箱 · 实战项目': 'Toolkit · Hands-on projects',
    '课程': 'Courses',
    'Golang 基础': 'Golang Basics',
    'Solidity 合约': 'Solidity Contracts',
    '后端实战': 'Backend Practice',
    '合约实战': 'Contract Practice',
    '项目拆解': 'Project Breakdown',
    '卡': 'Card',
    '原理': 'Principle',

    // 路径步骤与状态
    '第 ': 'Step ',
    ' 步': '',
    '步': 'steps',
    '已完成': 'Completed',
    '进行中': 'In progress',
    '未开始': 'Not started',
    '下一步': 'Next step',
    '完成本步，进入下一步 →': 'Complete this step, go next →',
    '进入下一步 →': 'Next step →',
    '完成本步 🎉': 'Complete this step 🎉',
    '本步已完成': 'Step completed',
    '继续下一步 →': 'Continue to next →',
    '完成「': 'Completed "',
    '」✅': '" ✅',
    '这是路径的最后一步 🎉': 'This is the last step of the path 🎉',
    '原理动画 · 动画学堂': 'Animation Lab · Interactive',
    '另有 ': 'Also used in ',
    ' 步也用到本页': ' more steps',
    '属于路径': 'Part of path',
    ' · ': ' · ',
    '/ 共 ': ' / of ',
    '下一步：': 'Next: ',
    '开始学习': 'Start learning',
    '标记完成': 'Mark done',
    '待解锁': 'Locked',
    '测验': 'Quiz',
    '小时': 'hrs',
    '下一步推荐': 'Up next',
    '预计 ': 'Est. ',
    ' 小时 · 完成后自动进入下一步': ' hrs · auto-advances when done',
    '继续学习': 'Continue learning',
    '🎉 恭喜！你已经走完了整条学习路径': '🎉 Congrats! You completed the whole learning path',
    '可以开始复习卡片模式查漏补缺，或者把网站分享给朋友照着学习。': 'You can review with flashcards to fill gaps, or share the site with friends.',
    '跟着路线一步一步走：每一步都有目标、学习资料和预计时长。完成一步，自动推荐下一步。': 'Follow the route step by step: each step has goals, materials and estimated time. Finish one and the next is suggested.',
    '共 ': 'Total ',
    '剩余约 ': '~',
    '严格模式已开启（按顺序解锁）': 'Strict mode on (unlock in order)',
    '严格模式已关闭（自由学习）': 'Strict mode off (free learning)',
    '严格模式：只有完成当前步骤才能解锁下一步': 'Strict mode: finish the current step to unlock the next',
    '自由模式：所有步骤均可学习': 'Free mode: all steps are open',
    '开始学习，加油 🚀': 'Let\'s start, go! 🚀',
    '已重置该步骤': 'Step reset',
    '这一阶段': ' this stage',
    '折叠': 'Collapse',
    '展开': 'Expand',
    '零': 'Zero', '一': 'One', '二': 'Two', '三': 'Three', '四': 'Four', '五': 'Five', '六': 'Six', '七': 'Seven',
    '阶段': 'Stage',
    ' · 共 ': ' · ',
    ' 周': ' weeks',
    ' 已完成': ' done',
    '已完成全部 ': 'All ',
    ' 步，可以回到学习路径回顾': ' steps done — revisit the learning path anytime',
    '从': 'From ',
    '开始 · ': ' · ',
    ' · 继续': ' · resume',
    ' · 下一步': ' · next',
    '查看学习路径': 'View learning path',
    '每个步骤是一个「区块」，按顺序连成一条链': 'Each step is a "block", chained in order',
    '■ 已上链 · 已确认': '■ On-chain · Confirmed',
    '已上链 · 已确认': 'On-chain · Confirmed',

    // 首页（方案一刊头横栏）
    '区块链开发学习中心': 'Blockchain Dev Learning Center',
    '从一本公开账本': 'Start with a public ledger',
    '开始学区块链': 'Learn blockchain',
    '零基础从「阶段 0 · 区块链基础」和原理动画开始，再沿学习路径依次学习 Go 后端、Solidity 智能合约、链上交互与项目拆解。': 'Start from scratch with "Stage 0 · Blockchain Basics" and the animation lab, then follow the path through Go backend, Solidity smart contracts, on-chain interaction and project breakdown.',
    '六个阶段': 'Six stages',
    '继续学习 →': 'Continue learning →',
    '查看学习路径 →': 'View learning path →',
    '本页目录': 'On this page',
    '关闭搜索': 'Close search',
    '学习阶段': 'Learning stages',
    '篇文档': 'docs',
    '篇': ' docs',
    ' 篇文档 ': ' docs ',
    ' 张卡片 ': ' cards ',
    ' 道面试题': ' interview questions',
    ' 篇': ' docs',
    ' 张': ' cards',
    '卡片已掌握 ': 'cards mastered ',
    '已读 ': 'read ',
    ' 篇': ' docs',
    '还没有进度 · 开始读第一篇后这里会亮起来': 'No progress yet · this lights up after your first doc',
    '进入学习路径中的这一阶段': 'Enter this stage in the learning path',
    '阶段 ': 'Stage ',
    '篇': ' articles',
    ' 篇': ' articles',
    '已读卡片': 'Cards mastered',

    // 原理笔记
    '把工作和学习中遇到的底层原理，一篇篇记下来，随时翻查——这里没有"学完"，只有"越攒越厚"。': 'Underlying principles from work and study, noted one by one for quick reference — there is no "finished" here, only "ever-growing".',
    ' 篇文章 · ': ' articles · ',
    ' 个主题': ' topics',

    // 原理动画页
    '原理沉淀 · 长期查阅': 'Principle notes · long-term reference',
    '哈希雪崩': 'Hash avalanche',
    'Merkle 汇聚': 'Merkle aggregation',
    '共识收敛': 'Consensus convergence',
    '51% 攻击': '51% attack',
    '永续合约': 'Perpetual futures',
    '撮合引擎': 'Matching engine',
    '关': 'levels',
    '步': ' steps',
    '大': ' modules',
    '配套精讲': 'Guided lessons',
    '实战演练': 'Hands-on drills',
    '学习模块': 'Learning modules',
    '看动画 · 建立直觉': 'Watch · build intuition',
    '先用 3D 动画看懂原理怎么运转，把哈希、共识这些抽象概念变成脑子里的画面。': 'Use 3D animations to see how principles work, turning abstract ideas like hashing and consensus into mental images.',
    '走路径 · 按阶段精读': 'Follow · read in depth',
    '顺着学习路径逐阶段精读文档，补齐动画背后的细节、公式与来龙去脉。': 'Follow the path and read docs stage by stage, filling in the details, formulas and background behind the animations.',
    '再验证 · 回动画点一遍': 'Verify · revisit the animation',
    '遇到卡壳的概念，回到动画点一遍、改个参数，直觉和细节就对上了。': 'When stuck, revisit the animation, tweak a parameter, and intuition meets detail.',
    '入门第一站 · 交互式 3D 动画': 'First stop · interactive 3D animation',
    '把区块链原理': 'Blockchain principles,',
    '变成看得见的动画': 'made visible',
    '能动手的 3D 动画逐帧演示哈希雪崩、Merkle 汇聚、共识收敛与 51% 攻击，配套精讲、测验与实战——从看懂原理，到做出项目。': 'Hands-on 3D animations frame-by-frame demonstrate hash avalanche, Merkle aggregation, consensus convergence and 51% attacks, with lessons, quizzes and practice — from understanding to building.',
    '关动画': 'animation levels',
    '六大看点': 'Six highlights',
    '从底层原理，一路走到链上实战': 'From core principles to on-chain practice',
    '区块链原理动画学堂': 'Blockchain Principle Animation Lab',
    '可视化学习': 'Visual learning',
    '入门第一站 · 贯穿全部阶段': 'First stop · spans all stages',
    '把抽象原理变成能动手的 3D 动画。33 关从哈希雪崩、Merkle 汇聚到共识收敛、51% 攻击逐帧演示，配原理精讲、章节测验与 Boss 战，最后一站从零上手永续合约与撮合引擎。': 'Turn abstract principles into hands-on 3D animations. 33 levels from hash avalanche, Merkle aggregation to consensus convergence and 51% attacks, with lessons, quizzes and boss fights, ending with building perpetual futures and a matching engine from scratch.',
    '33 关 Three.js 交互动画：粒子、流线、自动运镜对应真实原理，可拖拽旋转与点击触发': '33 interactive Three.js levels: particles, flows and auto-camera map to real principles, draggable and clickable',
    '原理精讲 + 测验 + 章节 Boss：文字讲义、引线标注即时对照动画，进度本地保存': 'Lessons + quizzes + boss fights: notes and callouts synced to animation, progress saved locally',
    '永续合约实战：12 步从接口定义到清算风控，真实 Solidity 片段': 'Perpetual futures: 12 steps from interface to liquidation risk, real Solidity snippets',
    '撮合引擎实战：12 步从订单簿到结算与高级交付，教学模拟不接真实资金': 'Matching engine: 12 steps from order book to settlement, teaching simulation with no real funds',
    '原理动画': 'Animation', 'DeFi 实战': 'DeFi practice', '教学模拟': 'Teaching simulation', '无构建静态站': 'No-build static site',
    '打开动画学堂': 'Open animation lab',
    'GitHub 仓库': 'GitHub repo',

    // 工具箱
    '工具箱 · 边学边用': 'Toolkit · learn by doing',
    '课程里读到的概念，在这里有能打开的实物：一个可以下单的交易所，一份随查随用的标准手册。学完一个知识点，就进来点一遍，比只读一遍记得牢。': 'Concepts from the course become things you can open: an exchange you can trade on, and a standards handbook. After learning a topic, come try it hands-on — you remember more than reading alone.',
    '个工具': ' tools',
    '建议配合卡片上的「搭配阶段」使用 —— 学到对应阶段时，进来点一遍，动手验证记得更牢。': 'Use with the "Pairs with stage" tag on cards — when you reach the matching stage, come try it hands-on to remember more.',
    '教学用加密货币交易所': 'Teaching crypto exchange',
    '动手实验': 'Hands-on lab',
    '搭配阶段 03 · 后端实战': 'Pairs with Stage 03 · Backend Practice',
    '一个能真正下单的交易所：订单簿按价格优先、时间优先撮合，余额用 decimal 字符串记账而不是 float64。页面可以看完盘口下限价单、看资产，也可以开永续仓和平仓。': 'An exchange you can really trade on: order book matches by price then time priority, balances use decimal strings instead of float64. View the book, place limit orders, check assets, open and close perpetual positions.',
    '订单簿 + 撮合引擎：每个交易对一个协程，WAL 落盘，现货账本 decimal 记账': 'Order book + matching engine: one goroutine per pair, WAL persistence, decimal spot ledger',
    '现货 / 永续：限价下单、撤单、资产查询，模拟账户与现货 USDT 分开': 'Spot / perpetual: limit orders, cancel, assets; demo account separate from spot USDT',
    'React 盘口：/trade 看盘下单、/orders 委托、/assets 充值、/futures 永续': 'React book: /trade to trade, /orders for orders, /assets to deposit, /futures perpetual',
    '测试网配套：ClaimableUSDT 教学币 + LayerZero 跨链 ytUSDT': 'Testnet extras: ClaimableUSDT teaching token + LayerZero cross-chain ytUSDT',
    'decimal / WAL': 'decimal / WAL',
    '打开仓库': 'Open repo',
    '项目笔记': 'Project notes',
    'ERC / EIP 标准速查': 'ERC / EIP Standards cheat sheet',
    '按真实业务场景组织的标准学习站': 'Standards learning site organized by real scenarios',
    '速查手册': 'Cheat sheet',
    '搭配阶段 04 · 合约实战': 'Pairs with Stage 04 · Contract Practice',
    '不是按编号背标准，而是先看它在哪个协议里被用、为什么非它不可。14 个常用 ERC/EIP 标准按 DEX / 借贷 / NFT / 钱包 / AI+Web3 五类场景组织，打开就能查。': 'Not memorizing standards by number, but seeing where each is used and why it is needed. 14 common ERC/EIP standards organized by DEX / lending / NFT / wallet / AI+Web3 scenarios, ready to look up.',
    '14 个标准 × 5 类场景：Uniswap / Aave / OpenSea / MetaMask / Agent 支付': '14 standards × 5 scenarios: Uniswap / Aave / OpenSea / MetaMask / Agent payments',
    '每个标准含核心接口表、可复制示例、常见踩坑与折叠面试问答': 'Each standard has core interfaces, copyable examples, common pitfalls and collapsible interview Q&A',
    '速查表按场景筛选 + 关键词搜索，附按依赖关系排的学习路径': 'Cheat sheet with scenario filters + keyword search, plus a dependency-ordered learning path',
    '15 道自测题即时判分，「已掌握」进度保存在本地': '15 self-test questions graded instantly, "mastered" progress saved locally',
    '打开速查站': 'Open cheat sheet',

    // 文档页
    '文档不存在': 'Document not found',
    '原理笔记 · ': 'Principle notes · ',
    '原理': 'Principle',
    '阶段 ': 'Stage ',
    '📄 阅读': '📄 Read',
    ' 卡片 ×': ' Cards ×',
    '✓ 已读': '✓ Read',
    '标记本文已读': 'Mark as read',
    '目录': 'Contents',
    '已取消本文已读标记': 'Read mark removed',
    '已标记本文已读 ✅ 路径中对应的 ': 'Marked as read ✅ Corresponding path steps ',
    ' 步已标为进行中': ' marked in progress',
    '已标记本文已读 ✅': 'Marked as read ✅',
    '下一篇 →': 'Next →',
    '← 上一篇': '← Previous',
    '上一篇': 'Previous',
    '下一篇': 'Next',
    '阶段步骤': 'Stage steps',
    '← 返回': '← Back',
    '返回 →': 'Back →',
    '原理笔记 · ': 'Principle notes · ',

    // 卡片
    '点击展开答案 ▾': 'Tap to reveal ▾',
    '点击收起 ▴': 'Tap to hide ▴',
    '已掌握': 'Mastered',
    '再看看': 'Review',
    '清除': 'Clear',
    '共 ': 'Total ',
    ' 张卡片 · 已掌握 ': ' cards · mastered ',
    ' 张 · 点击问题展开答案，自测后标记掌握情况': ' · tap a question to reveal the answer, then mark your mastery',
    '全部展开': 'Expand all',
    '全部收起': 'Collapse all',
    '隐藏已掌握': 'Hide mastered',
    '显示全部': 'Show all',
    '标记为已掌握 🧠': 'Marked mastered 🧠',
    '标记为再看看 🔁': 'Marked for review 🔁',
    '已清除': 'Cleared',

    // 面试中心
    '这题有原理讲解，展开后可看透': 'This question has a detailed principle explanation',
    '📖 原理': '📖 Principle',
    '原理讲解 · 展开看透': 'Principle · expand to dive in',
    '原理讲解 · 收起': 'Principle · collapse',
    '来自《': 'From "',
    '》': '"',
    '关联原理：': 'Related principle: ',
    '基础': 'Basic', '进阶': 'Intermediate', '深水': 'Deep dive',
    '待复习': 'To review',
    '🔥 必问': '🔥 Must-know',
    '⭐ 高频': '⭐ Frequent',
    '展开 ▾': 'Expand ▾',
    '收起 ▴': 'Collapse ▴',
    '再看': 'Review',
    '已掌握 ': 'Mastered ',
    ' / ': ' / ',
    ' 道 · 待复习 ': ' · to review ',
    ' 道': '',
    '全部': 'All',
    '未掌握': 'Unmastered',
    '面试中心': 'Interview Center',
    '交易系统面试 ': 'Trading system interview: ',
    ' 问 · ': ' questions · ',
    ' 个专题。先自己开口答，再展开对照；掌握度记在本地。': ' topics. Answer out loud first, then reveal to compare; mastery saved locally.',
    ' 题 ': ' q ',
    '筛选：': 'Filter: ',
    '搜题目 / 标签…': 'Search questions / tags…',
    '🎲 模拟面试': '🎲 Mock interview',
    '没有匹配的题目 🤷 试试换个关键词或清除筛选': 'No matching questions 🤷 try another keyword or clear filters',
    ' 道题': ' questions',
    '展开可见': 'Expand visible',
    '已展开，慢慢看 👀': 'Expanded, take your time 👀',
    '当前筛选下没有题目': 'No questions under current filters',
    // 方案一更新（12 节面试中心 / 13 节其他页面）
    '进度': 'Progress',
    '题': 'questions',
    '道题': 'questions',
    '在题目里搜索': 'Search questions',
    '模拟面试 · 10 题': 'Mock interview · 10 questions',
    '专题': 'Topics',
    '全部专题': 'All topics',
    '展开全部': 'Expand all',
    '全部收起': 'Collapse all',
    '已展开全部题目': 'Expanded all questions',
    '原理讲解': 'Principle',
    '还没有标为未掌握的题目': 'No questions marked unmastered',
    '还没有标为已掌握的题目': 'No questions marked mastered',
    '还没有标为待复习的题目': 'No questions marked for review',
    '没有找到包含该关键词的题目': 'No questions containing that keyword',
    '当前筛选': 'Current filters',
    '当前专题：': 'Current topic: ',
    '全部题目': 'All questions',
    '范围：': 'Scope: ',
    ' 问，按 ': ' questions across ',
    ' 个专题排列。先自己开口答，再展开对照。掌握度记在本地。': ' topics. Answer out loud first, then reveal to compare. Mastery is saved locally.',
    '严格模式（按顺序解锁）': 'Strict mode (unlock in order)',
    '自由模式（可跳跃学习）': 'Free mode (jump freely)',
    '先完成前一步，再解锁这一步': 'Finish the previous step to unlock this one',
    '没有找到相关内容': 'No results found',
    '张卡片': 'cards',
    '道面试题': 'interview questions',

    // 模拟面试
    '本轮 ': 'Round: ',
    ' 题完成': ' questions done',
    '会了 ': 'Got ',
    '要复习 ': 'To review ',
    '跳过 ': 'Skipped ',
    '总用时 ': 'Total time ',
    '平均每题 ': 'Avg / question ',
    '优先复考错题 ': 'Retest wrong ones first ',
    '状态不错，可以挑战更难的题或者去复习项目拆解。': 'Good job — try harder questions or review project breakdowns.',
    '基本掌握，把「要复习」的那几道再刷一遍。': 'Solid grasp — redo the ones marked "to review".',
    '别急，先回到对应章节把笔记补一遍，再来挑战。': 'No rush — revisit the matching chapter notes, then try again.',
    '再来一轮': 'Another round',
    '返回题库': 'Back to bank',
    ' 题': '',
    '退出（Esc）': 'Exit (Esc)',
    '先在脑子里过一遍答案，能讲出 70% 就算过。再点「显示答案」对照。': 'Run through the answer in your head; if you can explain ~70%, that counts. Then tap "Show answer" to compare.',
    '会了': 'Got it',
    '下一题 →': 'Next →',
    '显示答案（空格）': 'Show answer (Space)',
    '跳过': 'Skip',

    // 搜索
    '输入关键词开始搜索': 'Enter a keyword to search',
    '标题命中': 'Title match',
    '内容命中': 'Content match',
    '问题命中': 'Question match',
    '答案命中': 'Answer match',
    '题目命中': 'Question match',
    '搜索“': 'Search "',
    '”': '"',
    '共找到 ': 'Found ',
    ' 条结果：文档 ': ' results: docs ',
    ' 篇 · 复习卡片 ': ' · flashcards ',
    ' 张 · 面试题 ': ' · interview ',
    ' 道': ' questions',
    '文档': 'Docs',
    '复习卡片': 'Flashcards',
    '面试题': 'Interview',
    '没有找到相关内容 🤷': 'No results found 🤷',
    '清除筛选': 'Clear filters',
    '没有匹配的题目': 'No matching questions',
    '试试换个关键词': 'Try another keyword',

    // 进度总览
    '学习进度总览': 'Progress overview',
    '整体进度 = 学习路径 50% + 文档阅读 20% + 复习卡片 15% + 面试题 15%。进度保存在当前浏览器中，可以导出为文件备份，或在其它设备导入。': 'Overall = Learning Path 50% + Docs 20% + Flashcards 15% + Interview 15%. Progress is saved in this browser; export a backup or import on another device.',
    '文档阅读': 'Doc reading',
    '整体进度': 'Overall progress',
    '导出进度文件': 'Export progress',
    '导入进度文件': 'Import progress',
    '重置全部进度': 'Reset all progress',
    '导入会覆盖当前浏览器里的进度，导入前建议先导出一份备份。': 'Import overwrites current progress; export a backup first.',
    '共识笔记-学习进度-': 'consensus-notes-progress-',
    '进度文件已导出': 'Progress exported',
    '格式不正确': 'Invalid format',
    '导入会覆盖当前的阅读进度、卡片、学习路径和面试题记录，确定继续吗？': 'Import overwrites current reading, cards, path and interview records. Continue?',
    '进度已导入 ✅': 'Progress imported ✅',
    '导入失败：文件不是有效的进度文件。': 'Import failed: not a valid progress file.',
    '确定清空所有阅读进度、卡片掌握、面试题标记与学习路径记录吗？此操作无法撤销，建议先导出备份。': 'Clear all reading, cards, interview and path records? This cannot be undone; export a backup first.',
    '进度已重置': 'Progress reset',

    //  toast / 其它
    'mermaid.js 加载失败': 'Failed to load mermaid.js',
    'mermaid 渲染失败：': 'Mermaid render failed: ',

    // 脚本自动包裹补齐（带空格/单字/整段 HTML）
    '更新于 ': 'Updated ',
    '已完成 ': 'Completed ',
    ' 步 · ': ' steps · ',
    '张': ' cards',
    '卡片': 'cards',
    '道': ' questions',
    '一': 'One', '二': 'Two', '三': 'Three', '四': 'Four', '五': 'Five', '六': 'Six', '七': 'Seven',
    '进阶': 'Intermediate', '深水': 'Deep dive',
    'DeFi 实战': 'DeFi practice', '教学模拟': 'Teaching simulation', '无构建静态站': 'No-build static site',
    '<div class="main-inner"><p>文档不存在</p></div>': '<div class="main-inner"><p>Document not found</p></div>',
    '<div class="main-inner"><p>输入关键词开始搜索</p></div>': '<div class="main-inner"><p>Enter a keyword to search</p></div>'
  };

  // 长度>=2 的翻译键，按长度降序，供 DOM 子串替换（先长后短，避免短键切断长词）
  var LONG_KEYS = Object.keys(DICT).filter(function (k) { return k.length >= 2 && /[\u4e00-\u9fff]/.test(k); })
    .sort(function (a, b) { return b.length - a.length; });

  function t(s) {
    if (typeof s !== 'string') return s;
    // 中文模式返回原文；仅英文模式查字典，未命中仍返回中文原文（渐进降级）
    if (getLang() !== 'en') return s;
    return DICT[s] !== undefined ? DICT[s] : s;
  }

  // 数据文件按语言映射
  var DATA_FILES = {
    zh: ['js/content.js', 'js/path.js', 'js/interview.js', 'js/principle-detail.js'],
    en: ['js/content.en.js', 'js/path.en.js', 'js/interview.en.js', 'js/principle-detail.en.js']
  };

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src; s.onload = resolve; s.onerror = function () { reject(new Error('load failed: ' + src)); };
      document.body.appendChild(s);
    });
  }

  // 按当前语言加载数据，随后启动 app.js
  function boot(startApp) {
    var lang = getLang();
    document.documentElement.setAttribute('lang', lang === 'en' ? 'en' : 'zh-CN');
    applyStatic();
    var files = DATA_FILES[lang];
    // 英文数据缺失时回退中文，避免白屏
    function chain(i) {
      if (i >= files.length) { startApp(); return; }
      loadScript(files[i]).then(function () { chain(i + 1); }).catch(function () {
        if (lang === 'en') {
          var zhFiles = DATA_FILES.zh;
          var j = files.indexOf(files[i]);
          var zhChain = function (k) {
            if (k >= zhFiles.length) { startApp(); return; }
            loadScript(zhFiles[k]).then(function () { zhChain(k + 1); }).catch(function () { startApp(); });
          };
          zhChain(j);
        } else { startApp(); }
      });
    }
    chain(0);
  }

  // 替换 index.html 里的静态文案（title / placeholder / aria-label / 文本）
  function applyStatic() {
    if (getLang() !== 'en') return;
    function setAttr(sel, attr) {
      document.querySelectorAll(sel).forEach(function (el) {
        var v = el.getAttribute(attr);
        if (v) el.setAttribute(attr, t(v));
      });
    }
    // 文档标题按语言设置
    document.title = t(document.title);
    setAttr('[title]', 'title');
    setAttr('[aria-label]', 'aria-label');
    setAttr('input[placeholder]', 'placeholder');
    // 品牌名、侧栏按钮等固定文本节点
    var map = {
      '.brand b': 'Consensus Notes'
    };
    Object.keys(map).forEach(function (sel) {
      var el = document.querySelector(sel);
      if (el) el.textContent = map[sel];
    });
    // 刊头右侧工具（搜索 / 进度）是静态 DOM，启动时同步翻成英文
    var toolsEl = document.querySelector('.tools');
    if (toolsEl) localizeDOM(toolsEl);
  }

  // 渲染后处理模板字符串里残留的静态中文文本节点。
  // 跳过正文(.md-body)与代码/script/style，正文保留中文原文。
  var SKIP_TAGS = { SCRIPT:1, STYLE:1, CODE:1, PRE:1, TEXTAREA:1 };
  function localizeDOM(root) {
    if (getLang() !== 'en') return;
    if (!root) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false);
    var node;
    var toChange = [];
    while ((node = walker.nextNode())) {
      var p = node.parentNode;
      var skip = false;
      var a = p;
      while (a && a !== root) {
        if (a.nodeType === 1) {
          if (SKIP_TAGS[a.tagName]) { skip = true; break; }
          if (a.classList && (a.classList.contains('md-body'))) { skip = true; break; }
        }
        a = a.parentNode;
      }
      if (skip) continue;
      var raw = node.nodeValue;
      if (!raw || !/\S/.test(raw)) continue;
      if (!/[\u4e00-\u9fff]/.test(raw)) continue;
      var key = raw.trim();
      var translated = null;
      if (DICT[key] !== undefined) {
        var lead = raw.slice(0, raw.indexOf(key));
        var tail = raw.slice(raw.indexOf(key) + key.length);
        translated = lead + DICT[key] + tail;
      } else {
        // 子串替换：只替换长度>=2 的 key（避免单字误伤），长 key 优先
        translated = raw;
        LONG_KEYS.forEach(function (k) {
          if (translated.indexOf(k) >= 0) translated = translated.split(k).join(DICT[k]);
        });
      }
      if (translated !== null && translated !== raw) toChange.push([node, translated]);
    }
    toChange.forEach(function (pair) { pair[0].nodeValue = pair[1]; });
    // 动态模板里的 title / placeholder / aria-label
    root.querySelectorAll('[title],[placeholder],[aria-label]').forEach(function (el) {
      ['title', 'placeholder', 'aria-label'].forEach(function (attr) {
        var v = el.getAttribute(attr);
        if (!v || !/[\u4e00-\u9fff]/.test(v)) return;
        var nv = DICT[v] !== undefined ? DICT[v] : v;
        LONG_KEYS.forEach(function (k) { if (nv.indexOf(k) >= 0) nv = nv.split(k).join(DICT[k]); });
        if (nv !== v) el.setAttribute(attr, nv);
      });
    });
  }

  // 切换语言：保存并整页重载
  function toggle() {
    var next = getLang() === 'zh' ? 'en' : 'zh';
    setLang(next);
    try {
      var hash = location.hash || '#/home';
      sessionStorage.setItem('bcr_lang_redirect', hash);
    } catch (e) {}
    location.reload();
  }

  w.I18N = { getLang: getLang, setLang: setLang, t: t, boot: boot, toggle: toggle, dict: DICT, localizeDOM: localizeDOM };
})(window);
