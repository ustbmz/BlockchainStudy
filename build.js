// 构建脚本：把老师的作业要求 + 我的作业答案汇总为 content.js
// 用法: node build.js
const fs = require('fs');
const path = require('path');

// 源素材目录，可用环境变量覆盖：HW_DIR=... ANS_DIR=... node build.js
const HW = process.env.HW_DIR || '/Users/cnmz/Study/HomeworkList';
const ANS = process.env.ANS_DIR || '/Users/cnmz/Projects/homeWork';
const OUT = path.join(__dirname, 'js', 'content.js');

// 老师任务书读取：优先 HW_DIR → homeWork/_teacher/ → 站点仓库 sources/teacher/<章节id>.md
function readTeacher(file, chId) {
  if (fs.existsSync(file)) return fs.readFileSync(file, 'utf8');
  const fallbacks = [
    path.join(ANS, '_teacher', path.basename(file)),
    path.join(__dirname, 'sources', 'teacher', `${chId}.md`),
  ];
  for (const fallback of fallbacks) {
    if (fs.existsSync(fallback)) {
      if (!readTeacher._warned) {
        console.warn(`[warn] HW 目录缺失，老师任务书回落到 ${fallback}`);
        readTeacher._warned = true;
      }
      return fs.readFileSync(fallback, 'utf8');
    }
  }
  throw new Error(`老师任务书找不到：${file}（两个回落路径都不存在）`);
}

// ---------- 内容清单（按课程 5 大阶段组织） ----------
const chapters = [
  {
    id: 'go',
    num: '01',
    title: 'Golang 后端基础',
    weeks: 3,
    summary: 'Go 基础语法 → 并发编程 → GORM → Gin → 个人博客系统大作业，打牢 DApp 后端开发基本功。',
    teacherFile: path.join(HW, '01.基础一：DApp 后端基础(Golang的学习).md'),
    groups: [
      { name: 'Lesson 01 · Go 基础', docs: [
        { title: 'LeetCode 算法题笔记', file: 'backup/lesson01/01-leetcode.md', lang: 'md' },
        { title: 'SumTwoN', file: 'backup/lesson01/SumTwoN.go', lang: 'go' },
        { title: 'ArrayDuplicates', file: 'backup/lesson01/ArrayDuplicates.go', lang: 'go' },
        { title: 'MergeIntervals', file: 'backup/lesson01/MergeIntervals.go', lang: 'go' },
        { title: 'PlusOne', file: 'backup/lesson01/plusOne.go', lang: 'go' },
        { title: 'PlusOne V2', file: 'backup/lesson01/plusOneV2.go', lang: 'go' },
      ]},
      { name: 'Lesson 02 · Go 进阶（并发/OOP）', docs: [
        { title: 'Go 进阶学习笔记（并发 / OOP）', file: 'backup/lesson02/README.md', lang: 'md' },
        { title: 'Goroutine', file: 'backup/lesson02/goroutine.go', lang: 'go' },
        { title: 'Channel', file: 'backup/lesson02/channel.go', lang: 'go' },
        { title: 'Lock 同步', file: 'backup/lesson02/lock.go', lang: 'go' },
        { title: 'OOP', file: 'backup/lesson02/oop.go', lang: 'go' },
        { title: 'Pointer', file: 'backup/lesson02/pointer.go', lang: 'go' },
      ]},
      { name: 'Lesson 03 · GORM 数据库', docs: [
        { title: 'GORM 学习笔记', file: 'backup/lesson03/README.md', lang: 'md' },
        { title: 'Hooks 钩子', file: 'backup/lesson03/hooks.go', lang: 'go' },
        { title: 'Models 模型', file: 'backup/lesson03/models.go', lang: 'go' },
        { title: 'Query 查询', file: 'backup/lesson03/query.go', lang: 'go' },
      ]},
      { name: 'Lesson 04 · Gin 博客系统大作业', docs: [
        { title: '博客系统 README', file: 'backup/lesson04/ApiuseGIN/README.md', lang: 'md' },
        { title: '实现指南', file: 'backup/lesson04/ApiuseGIN/IMPLEMENTATION_GUIDE.md', lang: 'md' },
        { title: '测试结果', file: 'backup/lesson04/ApiuseGIN/TEST_RESULTS.md', lang: 'md' },
        { title: 'handlers/auth.go', file: 'backup/lesson04/ApiuseGIN/handlers/auth.go', lang: 'go' },
        { title: 'handlers/post.go', file: 'backup/lesson04/ApiuseGIN/handlers/post.go', lang: 'go' },
        { title: 'handlers/comment.go', file: 'backup/lesson04/ApiuseGIN/handlers/comment.go', lang: 'go' },
        { title: 'middleware/auth.go', file: 'backup/lesson04/ApiuseGIN/middleware/auth.go', lang: 'go' },
        { title: 'models/models.go', file: 'backup/lesson04/ApiuseGIN/models/models.go', lang: 'go' },
        { title: 'utils/jwt.go', file: 'backup/lesson04/ApiuseGIN/utils/jwt.go', lang: 'go' },
        { title: 'utils/password.go', file: 'backup/lesson04/ApiuseGIN/utils/password.go', lang: 'go' },
      ]},
    ],
  },
  {
    id: 'solidity',
    num: '02',
    title: 'Solidity 智能合约基础',
    weeks: 3,
    summary: 'Solidity 语法 → 进阶特性与安全 → Hardhat/Foundry 框架 → 作业实战（算法合约 / 求助水池 / NFT 拍卖市场）。',
    teacherFile: path.join(HW, '02.Solidity智能合约基础.md'),
    groups: [
      { name: '学习资料', docs: [
        { title: 'Solidity 学习大纲（1445 行完整笔记）', file: 'backup/solidity/Solidity学习大纲.md', lang: 'md' },
        { title: 'Solidity 高频面试题（50 题）', file: 'backup/solidity/Solidity面试题.md', lang: 'md', qa: 'h3' },
      ]},
      { name: 'Homework 01 · 算法合约', docs: [
        { title: 'binarySearch 二分查找', file: 'backup/solidity/homework01/binarySearch.sol', lang: 'solidity' },
        { title: 'checkMark 打标记', file: 'backup/solidity/homework01/checkMark.sol', lang: 'solidity' },
        { title: 'mergeSortedArray 合并有序数组', file: 'backup/solidity/homework01/mergeSortedArray.sol', lang: 'solidity' },
      ]},
      { name: 'Homework 02 · 求助水池', docs: [
        { title: 'BeggingContract', file: 'backup/solidity/homework02/BeggingContract.sol', lang: 'solidity' },
      ]},
      { name: 'Homework 03 · NFT 拍卖市场', docs: [
        { title: 'NFT 拍卖市场 README', file: 'backup/solidity/homework03/nft-auction-market/README.md', lang: 'md' },
        { title: '测试报告', file: 'backup/solidity/homework03/nft-auction-market/测试报告.md', lang: 'md' },
        { title: 'NftAuction.sol', file: 'backup/solidity/homework03/nft-auction-market/contracts/NftAuction.sol', lang: 'solidity' },
        { title: 'NftAuctionV2.sol（升级版）', file: 'backup/solidity/homework03/nft-auction-market/contracts/NftAuctionV2.sol', lang: 'solidity' },
        { title: 'AuctionNFT.sol', file: 'backup/solidity/homework03/nft-auction-market/contracts/AuctionNFT.sol', lang: 'solidity' },
        { title: 'AuctionProxy.sol（代理合约）', file: 'backup/solidity/homework03/nft-auction-market/contracts/AuctionProxy.sol', lang: 'solidity' },
      ]},
    ],
  },
  {
    id: 'backend',
    num: '03',
    title: '后端实战：Go-Ethereum',
    weeks: 1,
    summary: '用 Go 与以太坊交互：RPC 客户端、账户与单位换算、查询区块、构建并签名发送交易、合约 ABI 与绑定。',
    teacherFile: path.join(HW, '03.后端实战.md'),
    groups: [
      { name: '笔记与架构', docs: [
        { title: 'goEth 项目说明', file: 'backup/goEth/README.md', lang: 'md' },
        { title: 'Go-Ethereum 核心功能与架构设计', file: 'backup/goEth/src/Go-Ethereum 核心功能与架构设计.md', lang: 'md' },
      ]},
      { name: '实战模块', docs: [
        { title: 'counter · 合约部署与调用', file: 'backup/goEth/src/counter/README.md', lang: 'md' },
        { title: 'counter/main.go', file: 'backup/goEth/src/counter/main.go', lang: 'go' },
        { title: 'Counter.sol', file: 'backup/goEth/src/counter/contracts/Counter.sol', lang: 'solidity' },
        { title: 'queryblock · 查询区块', file: 'backup/goEth/src/queryblock/README.md', lang: 'md' },
        { title: 'queryblock/main.go', file: 'backup/goEth/src/queryblock/main.go', lang: 'go' },
        { title: 'queryblock/rpc/rpc.go', file: 'backup/goEth/src/queryblock/rpc/rpc.go', lang: 'go' },
        { title: 'sendtx/main.go · 发送交易', file: 'backup/goEth/src/queryblock/sendtx/main.go', lang: 'go' },
        { title: 'sendtx/main_test.go', file: 'backup/goEth/src/queryblock/sendtx/main_test.go', lang: 'go' },
      ]},
    ],
  },
  {
    id: 'defi',
    num: '04',
    title: '合约实战：Stake / Uniswap / ERC',
    weeks: 3,
    summary: 'MetaNodeStake 质押合约分析与 Foundry 迁移测试 → Uniswap V2/V3 原理与问答（ERC/EIP 标准见学习路径外链手册）。',
    teacherFile: path.join(HW, '04.合约实战学习.md'),
    groups: [
      { name: '作业题目', docs: [
        { title: '合约实战作业题目', file: 'backup/MeteNode/00.合约实战作业题目.md', lang: 'md' },
      ]},
      { name: 'MetaNodeStake 质押合约', docs: [
        { title: '业务逻辑分析', file: '01.MetaNodeStake-业务逻辑分析.md', lang: 'md' },
        { title: 'Foundry 迁移记录', file: '02.Foundry-迁移记录.md', lang: 'md' },
        { title: 'Foundry 测试用例', file: '03.Foundry-测试用例.md', lang: 'md' },
      ]},
      { name: 'Uniswap V2', docs: [
        { title: '01 计算原理', file: 'uniswapV2 StudyNotes/01-uniswap计算原理.md', lang: 'md' },
        { title: '02 手续费', file: 'uniswapV2 StudyNotes/02-uniswap手续费.md', lang: 'md' },
        { title: '03 流动性', file: 'uniswapV2 StudyNotes/03-uniswap流动性.md', lang: 'md' },
        { title: '04 无常损失', file: 'uniswapV2 StudyNotes/04-uniswap无常损失.md', lang: 'md' },
        { title: '05 闪电贷', file: 'uniswapV2 StudyNotes/05-uniswap闪电贷.md', lang: 'md' },
        { title: '06 TWAP', file: 'uniswapV2 StudyNotes/06-unuswap TWAP.md', lang: 'md' },
        { title: 'Uniswap V2 问答（复习卡片）', file: '05.UniswapV2问答.md', lang: 'md', qa: 'h2' },
      ]},
      { name: 'Uniswap V3', docs: [
        { title: 'Uniswap V3 问答（复习卡片）', file: '06.Uniswapv3问答.md', lang: 'md', qa: 'h3' },
      ]},
    ],
  },
  {
    id: 'project',
    num: '05',
    title: '项目拆解',
    weeks: 6,
    summary: '四个项目（Pledge / EasySwap / MetaNode 永续 / market-match），每个项目两份文档：合约拆解学习笔记 + 项目拆解文档。',
    teacherFile: path.join(HW, '05.项目拆解.md'),
    groups: [
      { name: 'Pledge · 固定利率借贷', docs: [
        { title: 'Pledge 合约拆解学习笔记', src: '/Users/cnmz/Study/ProjectBreakdown/ProjectBreakdown-Pledge/Pledge合约拆解学习笔记.md', lang: 'md' },
        { title: 'Pledge 项目拆解文档', src: '/Users/cnmz/Study/ProjectBreakdown/ProjectBreakdown-Pledge/Pledge项目拆解文档.md', lang: 'md' },
      ]},
      { name: 'NFTMarket · NFT 链上订单簿', docs: [
        { title: 'NFTMarket 合约拆解学习笔记', src: '/Users/cnmz/Study/ProjectBreakdown/ProjectBreakdown-NFTMarket/NFTMarket合约拆解学习笔记.md', lang: 'md' },
        { title: 'NFTMarket 项目拆解文档', src: '/Users/cnmz/Study/ProjectBreakdown/ProjectBreakdown-NFTMarket/NFTMarket项目拆解文档.md', lang: 'md' },
      ]},
      { name: 'MetaNode · 永续合约 DEX', docs: [
        { title: 'MetaNode 永续合约拆解学习笔记', src: '/Users/cnmz/Study/ProjectBreakdown/perpetual-contract/永续合约拆解学习笔记.md', lang: 'md' },
        { title: 'MetaNode 永续合约项目拆解文档', src: '/Users/cnmz/Study/ProjectBreakdown/perpetual-contract/永续合约项目拆解文档.md', lang: 'md' },
      ]},
      { name: 'market-match · 撮合引擎', docs: [
        { title: 'market-match 撮合引擎核心拆解学习笔记', src: '/Users/cnmz/Study/ProjectBreakdown/market-match/撮合引擎核心拆解学习笔记.md', lang: 'md' },
        { title: 'market-match 撮合引擎项目拆解文档', src: '/Users/cnmz/Study/ProjectBreakdown/market-match/撮合引擎项目拆解文档.md', lang: 'md' },
      ]},
      { name: '整体总结 · 四项目对照', docs: [
        { title: '拆解项目整体总结', src: '/Users/cnmz/Study/ProjectBreakdown/拆解项目整体总结.md', lang: 'md' },
      ]},
    ],
  },
];

// ---------- 工具函数 ----------
// 去掉 md 顶部的 YAML frontmatter（Obsidian 的 cssclasses 等本地配置，不该出现在网页上）
function stripFrontmatter(s) {
  const m = s.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  if (m && /^[A-Za-z_][\w-]*\s*:/m.test(m[1])) return s.slice(m[0].length).replace(/^\s*\n/, '');
  return s;
}
function read(f) { return stripFrontmatter(fs.readFileSync(path.join(ANS, f), 'utf8')); }
function slug(s) { return s; }

// 从 md 抽取 Q&A 卡片：匹配 "## 1. xxx？" / "### 2、xxx？" 之类的编号标题
function extractQA(md, level) {
  const lines = md.split('\n');
  const cards = [];
  let cur = null;
  const re = new RegExp(`^#{${level}}\\s+(\\d+[\\.、].*)$`);
  let group = null;
  for (const line of lines) {
    const g = line.match(/^#{2}\s+(.+)$/);
    if (level === 3 && g && !re.test(line)) { group = g[1].replace(/^一、|^二、|^三、|^四、|^五、|^六、|^七、|^八、|^九、|^十、/, ''); continue; }
    const m = line.match(re);
    if (m) {
      if (cur) cards.push(cur);
      cur = { q: m[1].trim(), a: [], group };
    } else if (cur) {
      cur.a.push(line);
    }
  }
  if (cur) cards.push(cur);
  return cards.map(c => ({ q: c.q, group: c.group, a: c.a.join('\n').trim() }))
    .filter(c => c.a.length > 0);
}

// ---------- 组装 ----------
// 旧 content 兜底：源文件被清理（如 homeWork 整理）时，沿用上次构建的文档内容
const oldDocs = (() => {
  try {
    const raw = fs.readFileSync(OUT, 'utf8');
    const old = JSON.parse(raw.replace(/^window\.__CONTENT__ = /, '').replace(/;\s*$/, ''));
    return Object.fromEntries(old.docs.map(od => [od.title, od.content]));
  } catch (e) { return {}; }
})();
const docIndex = [];
const allCards = [];
let idc = 0;
for (const ch of chapters) {
  ch.docs = [];
  for (const g of ch.groups) {
    for (const d of g.docs) {
      const id = `d${++idc}`;
      let content, cards = [];
      if (d.inline === 'projectTodo') {
        content = [
          '# 项目拆解模板（三大项目通用）',
          '',
          '> **「给我看你的流程图而不看数据表，我依然茫然；给我看你的数据表，我通常不需要流程图——它显而易见。」**',
          '> —— Fred Brooks《人月神话》',
          '',
          '> 拆解一个项目，从数据定义开始。数据结构是业务的沉淀，流程只是对数据的变换——业务的所有秘密都藏在字段里。',
          '',
          '> 拆解的重点不是读代码，而是从业务角度讲清「这个项目解决什么问题、钱怎么走、谁在什么时候做什么」。',
          '> 每个项目照这份模板填一遍，**填不出来的地方就是下一步要去看的代码**。',
          '',
          '## 一、10 分钟准备：先建立地图',
          '',
          '拆任何项目之前先别看代码，按顺序做四件事：',
          '',
          '1. **读 README**：项目解决什么问题，有哪些角色（用户 / 管理员 / LP / 清算人）',
          '2. **看部署脚本**（`script/`、`deploy/`、`hardhat.config`）：一共部署几个合约，谁引用谁',
          '3. **列合约清单**：主合约 / 代币 / 预言机 / 库 / 代理',
          '4. **翻目录结构**：`contracts/`、`src/`、`internal/`、`api/` 各自装什么',
          '',
          '> 产出：一张手写的「合约依赖草图」，标注 A 调用 B、B 持有 C 的地址。',
          '',
          '## 二、读码四步法：以数据为中心的顺序',
          '',
          '> **数据结构是业务的沉淀，流程只是对数据的变换。** 看懂了系统「记什么」，再看「怎么改」就顺理成章——这正是序言里 Fred Brooks 那句话的含义。',
          '',
          '```',
          '1. 数据定义   → 系统记什么？（struct / enum / 建表语句 / 类型定义）',
          '2. 主线流程   → 数据怎么变？（一笔业务从头到尾改了哪些字段）',
          '3. 风控边界   → 什么时候拒绝变？（校验、清算、熔断、STP）',
          '4. 工程可靠性 → 崩了怎么办？（持久化、恢复、幂等、并发模型）',
          '```',
          '',
          '第 1 步「看数据定义」具体看 4 个关注点：',
          '',
          '1. **枚举 / 状态字段**（如 `PoolState`、`OrderState`）——业务的「生命周期地图」，把合法的状态转移路径抄下来，主流程就有了骨架',
          '2. **结构体的字段本身**——每个字段问一句「它记录了业务的什么」；看不懂的先标出来，读函数时会自然解开',
          '3. **存储布局 / 容器选择**——数组还是 map？链上还要看 storage pack 不 pack（省不省 gas）；数据放在哪，决定性能上限',
          '4. **字段间的不变式**——如 `credit = paper × fundingRate + reducedCredit`，是理解系统的钥匙，通常藏在注释或测试里',
          '',
          '四项目验证：最核心的三个必讲亮点——Pledge 的池子状态机、MetaNode 的两数账本、market-match 的 DB 定序——**全部是从数据定义里先读出来的，没有一个来自函数逻辑**。每一步都以数据为中心提问：第 2 步追问「谁有权改它」，第 3 步追问「非法修改怎么挡」，第 4 步追问「改到一半挂了怎么办」。',
          '',
          '## 三、架构图模板',
          '',
          '画三列，箭头标清方向与含义（调用 / 事件回传）：',
          '',
          '```',
          '┌─────────────┐    写交易 / 读状态    ┌─────────────┐',
          '│  前端 DApp   │ ───────────────────▶ │   智能合约    │',
          '│ (React/Vue) │ ◀─────────────────── │  (Solidity)  │',
          '└──────┬──────┘     链上事件 / 查询    └──────┬──────┘',
          '       │                                     │ 事件日志',
          '       │ REST / WebSocket                     ▼',
          '       │                              ┌─────────────┐',
          '       └────────────────────────────▶ │   后端服务    │',
          '                                      │ 同步/索引/API │',
          '                                      └──────┬──────┘',
          '                                             ▼ 读写',
          '                                      ┌─────────────┐',
          '                                      │  数据库/缓存  │',
          '                                      └─────────────┘',
          '```',
          '',
          '画完必须能回答：',
          '',
          '- 前端哪些操作**直接调合约**，哪些走**后端 API**',
          '- 后端靠**什么事件**感知链上变化（事件名 + 关键字段）',
          '- 数据库存的是**全量同步**还是**只存聚合结果**',
          '',
          '## 四、核心业务流程（用户视角）',
          '',
          '按「谁 → 做什么 → 触发什么 → 结果」写成表格，一步一行：',
          '',
          '| # | 用户操作 | 前端动作 | 合约方法 | 状态变化 | 事件 |',
          '|---|---------|---------|---------|---------|------|',
          '| 1 | 授权代币 | 调 approve | `approve(spender, amt)` | allowance 更新 | Approval |',
          '| 2 | 质押 | 调合约 | `stake(amt)` | 用户份额↑、池子余额↑ | Staked |',
          '| 3 | … | | | | |',
          '',
          '> 能一张表写完的流程才算真理清了。超过 8 步就拆两条：**正常流程** 与 **异常/清算流程**。',
          '',
          '## 五、模块职责表',
          '',
          '| 层 | 模块 / 文件 | 职责（一句话） | 关键方法 / 接口 |',
          '|----|------------|--------------|----------------|',
          '| 合约 | | | |',
          '| 后端 | | | |',
          '| 前端 | | | |',
          '',
          '判断标准：**一句话说不清职责的模块，说明还没看懂它为什么存在**。',
          '',
          '## 六、资金流转清单',
          '',
          '钱是这个行业最真实的需求，逐条列清楚：',
          '',
          '- 用户的钱从哪来、进到哪个地址（合约 / 托管 / 多签）',
          '- 合约余额被谁、在什么条件下动用',
          '- 手续费 / 奖励从哪出、比例多少、怎么算',
          '- 退出时钱怎么回、有没有锁定期',
          '- 极端情况（清算、坏账、紧急提现）资金如何处理',
          '',
          '> 检验一句话：**如果我是攻击者，钱最可能从哪个环节被拿走？**',
          '',
          '## 七、三个项目的关键提问',
          '',
          '### Pledge（质押）',
          '',
          '- 奖励分配的数学模型是什么（累计每份额奖励 / 按时间线性 / 复利）',
          '- 用户份额怎么记账，为什么用「份额」而不是直接记余额',
          '- 解质押有没有锁定期或队列，为什么需要它',
          '- 谁能改奖励速率、谁能暂停合约（权限模型）',
          '- 奖励池余额不足时会发生什么',
          '',
          '### NFT Market（市场）',
          '',
          '- 挂单是把 NFT **托管进市场合约**，还是只做 **approve 授权**',
          '- 成交时 NFT 与 ETH 的转移顺序，如何避免「付了钱 NFT 没到」',
          '- 版税 / 平台费怎么算，从谁的钱里扣',
          '- 取消挂单谁付 gas，挂单数据存链上还是链下',
          '- 后端如何把「挂单事件」变成前端可翻页查询的列表',
          '',
          '### 永续合约（Perpetual）',
          '',
          '- 逐仓还是全仓，保证金与仓位怎么记账',
          '- 标记价格从哪来（预言机 / 指数 + 基差），为什么不用最新成交价',
          '- 资金费率的计算方式与结算周期，多空谁付谁',
          '- 强平条件怎么判定，清算人奖励从哪出',
          '- perp-backend 如何保证「链上仓位」与「数据库仓位」一致（对账 / 回滚）',
          '',
          '## 八、输出与自检',
          '',
          '每个项目完成后必须交付三样东西：',
          '',
          '- [ ] 一张整体架构图（三列 + 箭头 + 事件流向）',
          '- [ ] 一页核心业务流程表（用户视角，含异常流程）',
          '- [ ] 一页模块职责表 + 资金流转清单',
          '',
          '自检问题（答不上就回去补）：',
          '',
          '- [ ] 能用 3 分钟向非技术人员讲清这个项目做什么',
          '- [ ] 能说出用户每点一次按钮，链上到底发生了什么',
          '- [ ] 能指出项目里最值钱、也最容易被攻击的地方',
          '- [ ] 换一个同类型项目（另一个 DEX / 借贷协议），1 小时内能画出架构草图',
          '',
          '## 九、笔记区',
          '',
          '### Pledge',
          '',
          '> 待填：一句话业务定位 / 架构图 / 核心流程 / 资金流 / 疑点清单',
          '',
          '### NFT Market',
          '',
          '> 待填',
          '',
          '### 永续合约',
          '',
          '> 待填',
        ].join('\n');
      } else if (d.lang === 'md') {
        if (d.src) {
          content = stripFrontmatter(fs.readFileSync(d.src, 'utf8'));
        } else if (fs.existsSync(path.join(ANS, d.file))) {
          content = read(d.file);
        } else if (oldDocs[d.title]) {
          content = oldDocs[d.title];
          console.log(`[reuse] 源文件缺失，沿用上次构建内容：${d.title}`);
        } else {
          throw new Error(`找不到源文件且无旧内容可沿用：${d.file}`);
        }
      } else {
        // 代码文件：包一层代码块，标题取文件内 package/pragma 前的注释也可以，直接渲染
        const code = read(d.file);
        content = `## ${d.title}\n\n> 源码文件：\`${d.file.replace(/^backup\//, 'homeWork/')}\`\n\n\`\`\`${d.lang}\n${code.replace(/\n$/, '')}\n\`\`\`\n`;
      }
      if (d.qa) cards = extractQA(content, d.qa === 'h2' ? 2 : 3);
      const doc = {
        id, chapter: ch.id, group: g.name, title: d.title,
        isTeacher: false, lang: d.lang, qa: !!d.qa,
        content,
      };
      if (d.qa) {
        doc.cardStart = allCards.length;
        cards.forEach((c, i) => allCards.push({ id: `${id}-c${i}`, docId: id, chapter: ch.id, group: g.name, docTitle: d.title, ...c }));
        doc.cardEnd = allCards.length;
      }
      ch.docs.push(doc);
      docIndex.push(doc);
      d._id = id; // 回写到清单条目，供 meta 使用
    }
  }
  // 老师的作业要求文档（pinned）
  const tid = `t-${ch.id}`;
  const tDoc = {
    id: tid, chapter: ch.id, group: '老师要求', title: '作业要求（老师的原始任务书）',
    isTeacher: true, lang: 'md', qa: false,
    content: readTeacher(ch.teacherFile, ch.id),
  };
  ch.docs.unshift(tDoc);
  docIndex.push(tDoc);
}

// ---------- 面试题库 ----------
// 唯一来源：ProjectBreakdown/区块链拆解项目面试题.md
//   # 标题（忽略）
//   引言（忽略）
//   ## 分类名
//   1. 题目
//      答案段落（缩进 3 空格，可多段）
// 换题、加题只改这份 md，然后 node build.js
const INTERVIEW_SRC = process.env.IQ_SRC || '/Users/cnmz/Study/ProjectBreakdown/区块链面试题.md';
const INTERVIEW_OUT = path.join(__dirname, 'js', 'interview.js');

// 分类名 → 稳定 id + 默认难度 + 兜底说明（改标题不会打乱配色和本地进度）
const IQ_CATS = {
  '四套拆解': { id: 'projects', level: 3, desc: '四套拆解各留一个判断，考的是「为什么这么设计」' },
  '区块链基础': { id: 'chain', level: 1, desc: '链上账本的基本盘：区块、UTXO、共识、双花' },
  '以太坊交易': { id: 'ethtx', level: 1, desc: '从钱包到上链，交易生命周期里的每个字段' },
  'Solidity': { id: 'solidity', level: 2, desc: '语言与安全：存储位置、可见性、重入、升级' },
  '代币标准': { id: 'token', level: 1, desc: 'ERC20 / ERC721 的语义和常见坑' },
  '签名、预言机与安全': { id: 'security', level: 2, desc: '签名重放、预言机操纵、抢跑与随机数' },
  '工程': { id: 'eng', level: 2, desc: '本地链、部署、索引、私钥管理' },
  'Go': { id: 'go', level: 2, desc: '撮合引擎用到的并发与工程细节' },
  'MetaNodeStake（质押挖矿）': { id: 'stake', level: 3, desc: '多池质押记账：accRps、水位、锁定队列、代理升级' },
  'Uniswap V2': { id: 'univ2', level: 3, desc: '恒定乘积 AMM：滑点、LP、闪电换币、TWAP 预言机' },
  'Uniswap V3': { id: 'univ3', level: 3, desc: '集中流动性：tick、区间订单、mint/burn/collect' },
  'NFT 拍卖作业': { id: 'auction', level: 3, desc: '多币种出价折算美元、预言机快照、UUPS 升级' },
  '捐赠合约、提款方式与工具链': { id: 'pattern', level: 2, desc: 'transfer/send/call、pull 模式、constant/immutable' },
  '常用 ERC / EIP': { id: 'eip', level: 2, desc: 'permit、1155/165/2981、1271、4626、4337' },
  'Go-Ethereum': { id: 'geth', level: 2, desc: '执行层与共识层分工、交易池、MPT 状态根、abigen' },
  '现货撮合': { id: 'spot', level: 2, desc: '现货撮合手册（cex-go）：订单簿、TIF、资金冻结、幂等与 WAL/Outbox' },
  '撮合引擎（cex-go）': { id: 'match', level: 3, desc: '撮合核心 31 题：架构、订单簿规则、WAL 恢复、账本与引擎队列' },
  '永续合约系统': { id: 'perp', level: 3, desc: '永续合约 20 题：订单流程、幂等一致性、保证金强平、Redis 与恢复' },
};

function parseInterview() {
  const categories = [];
  const questions = [];
  if (!fs.existsSync(INTERVIEW_SRC)) {
    // 源文件缺失时沿用上一次构建结果，避免题库被清空
    if (fs.existsSync(INTERVIEW_OUT)) {
      console.warn(`[warn] 面试题库源文件缺失：${INTERVIEW_SRC}，沿用现有 ${INTERVIEW_OUT}`);
      const prev = fs.readFileSync(INTERVIEW_OUT, 'utf8')
        .replace(/^window\.__INTERVIEW__ = /, '').replace(/;\s*$/, '');
      const payload = JSON.parse(prev);
      return { categories: payload.categories || [], questions: payload.questions || [] };
    }
    return { categories, questions };
  }

  const raw = fs.readFileSync(INTERVIEW_SRC, 'utf8').replace(/\r\n/g, '\n');
  let cat = null, cur = null, inCode = false, descBuf = [];

  const flush = () => {
    if (cur && cur.q) {
      // 答案段落在原文里缩进 3~4 空格，交给 markdown 渲染前先去掉这层缩进
      cur.a = cur.a.map(l => l.replace(/^ {1,4}(?=\S)/, '')).join('\n').trim();
      questions.push(cur);
      cat.count++;
    }
    cur = null;
  };

  raw.split('\n').forEach(line => {
    if (line.trimStart().startsWith('```')) inCode = !inCode;
    if (!inCode) {
      const h2 = line.match(/^##\s+(.+)$/);
      if (h2) {
        flush();
        const name = h2[1].trim();
        const conf = IQ_CATS[name] || { id: name.toLowerCase().replace(/\s+/g, '-'), level: 2, desc: '' };
        cat = { id: conf.id, name, desc: '', count: 0, level: conf.level, _desc: conf.desc };
        descBuf = [];
        categories.push(cat);
        return;
      }
      const qm = line.match(/^(\d+)[.、]\s+(.+)$/);
      if (qm && cat) {
        if (!cat.desc) cat.desc = descBuf.length ? descBuf.join(' ') : (cat._desc || '');
        flush();
        cur = {
          no: +qm[1], q: qm[2].trim(), a: [],
          level: cat.level, tags: [], cat: cat.id, catName: cat.name,
        };
        return;
      }
    }
    if (cur) cur.a.push(line);
    else if (cat && line.trim() && !line.trim().startsWith('#')) descBuf.push(line.trim());
  });
  flush();

  // 题 id 用文档里的原始编号：增删某一题不会让后面的题全部错位
  questions.forEach(q => { q.id = 'p' + q.no; });
  categories.forEach(c => { delete c._desc; });
  return { categories: categories.filter(c => c.count), questions };
}

const interview = parseInterview();
const interviewPayload = {
  builtAt: new Date().toISOString().slice(0, 10),
  categories: interview.categories,
  questions: interview.questions,
};
fs.writeFileSync(INTERVIEW_OUT, 'window.__INTERVIEW__ = ' + JSON.stringify(interviewPayload) + ';');

// ---------- 搜索索引 ----------
const searchIndex = docIndex.map(d => ({
  id: d.id, chapter: d.chapter, title: d.title,
  text: d.content.slice(0, 120000),
}));

const meta = {
  title: '区块链开发工程师 · 系统课程复习中心',
  builtAt: new Date().toISOString().slice(0, 10),
  chapters: chapters.map(c => ({
    id: c.id, num: c.num, title: c.title, weeks: c.weeks, summary: c.summary,
    groups: c.groups.map(g => ({ name: g.name, docIds: g.docs.map(d => d._id) })),
    teacherDocId: `t-${c.id}`,
  })),
  cardCount: allCards.length,
};

const payload = { meta, docs: docIndex, cards: allCards, searchIndex };
fs.writeFileSync(OUT, 'window.__CONTENT__ = ' + JSON.stringify(payload) + ';');
console.log(`✔ 生成 ${OUT}`);
console.log(`  文档 ${docIndex.length} 篇 · 复习卡片 ${allCards.length} 张 · 内容 ${(fs.statSync(OUT).size / 1024).toFixed(0)} KB`);
console.log(`✔ 生成 ${INTERVIEW_OUT}`);
console.log(`  面试题 ${interview.questions.length} 道 · 分类 ${interview.categories.length} 个 · ${(fs.statSync(INTERVIEW_OUT).size / 1024).toFixed(0)} KB`);
