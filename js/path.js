/* 学习路径数据：按 6 个学习阶段组织的有序步骤
   - docs / cards：用文档 id 引用（如 'l1'、'b1'、'd5'）；构建时 node build.js 会校验引用，找不到会报错。
   - stage：0 = 区块链基础，1~5 = 五个学习阶段（对应 content.js 的章节 chapter）。
   - motion: true 表示这一步是原理动画（外链动画学堂），进度同样记在路径里。
   - 纯学习路径：不含老师任务书、作业代码、阶段测验。 */
window.__LEARN_PATH__ = {
  stages: [
    { stage: 0, num: '00', title: '区块链基础', weeks: 1, tag: '零基础从这里开始', chapter: 'basics' },
    { stage: 1, chapter: 'go', tag: '后端方向必修', note: '零基础？建议先完成阶段 0 和原理动画，再来学 Go。' },
    { stage: 2, chapter: 'solidity' },
    { stage: 3, chapter: 'backend' },
    { stage: 4, chapter: 'defi' },
    { stage: 5, chapter: 'project' },
  ],
  steps: [
    // ---------- 阶段 0：区块链基础 ----------
    { id: 'z00', stage: 0, t: '原理动画：先建立直觉', d: '打开动画学堂，用可交互的 3D 动画看哈希雪崩、Merkle 汇聚、共识收敛和 51% 攻击。先有画面，再读文字。看完回来把这一步标记完成。', h: 2, motion: true },
    { id: 'z01', stage: 0, t: '区块链是什么', d: '从一本公开账本理解区块链解决的问题：区块里有什么、区块如何成链、一笔交易如何被确认。', h: 1, docs: ['b1'] },
    { id: 'z02', stage: 0, t: '哈希与 Merkle 树', d: '理解哈希的性质、区块链在哪些地方用到哈希，以及 Merkle 树如何用少量哈希证明某笔交易在区块里；顺带了解区块链的节点与数据如何存储。', h: 2, docs: ['b2', 'p4'] },
    { id: 'z03', stage: 0, t: '公私钥、签名、地址与助记词', d: '理解私钥、公钥、地址的推导关系，数字签名证明了什么，以及助记词为什么必须离线保管。', h: 2, docs: ['b3', 'p3'] },
    { id: 'z04', stage: 0, t: '钱包与交易', d: '钱包保存的是私钥而不是币；认识一笔以太坊交易的各个字段和三种用途。', h: 1, docs: ['b4'] },
    { id: 'z05', stage: 0, t: '比特币 UTXO 与以太坊账户模型', d: '对比两种记账方式，认识以太坊的外部账户与合约账户。', h: 1, docs: ['b5'] },
    { id: 'z06', stage: 0, t: '共识机制：PoW、PoS 与 51% 攻击', d: '理解为什么需要共识、PoW 和 PoS 如何工作、51% 攻击能做什么不能做什么。', h: 2, docs: ['b6'] },
    { id: 'z07', stage: 0, t: 'Gas、nonce 与区块浏览器', d: '理解 Gas 与 EIP-1559 交易费、账户 nonce 的作用，学会在区块浏览器上看懂一笔交易。', h: 1, docs: ['b7'] },
    { id: 'z08', stage: 0, t: '测试网与 MetaMask 实操', d: '安装 MetaMask，切换到 Sepolia，领取测试币，发出第一笔链上交易并在区块浏览器中查看。', h: 2, docs: ['b8'] },

    // ---------- 阶段一：Go 后端工程 ----------
    { id: 'p01', stage: 1, t: 'Go 基础语法系统梳理', d: '从变量、类型、流程控制，到函数、切片、map、结构体、接口与错误处理，一次把语法主线走通。', h: 6, docs: ['l1'] },
    { id: 'p02', stage: 1, t: 'Go 并发编程', d: '掌握 goroutine、channel、select、Mutex/WaitGroup 与 Context，理解 Go 的 CSP 并发模型和数据竞争的检测方式。', h: 8, docs: ['l2'] },
    { id: 'p03', stage: 1, t: 'GORM 数据库开发', d: '从模型定义、CRUD、关联预加载到事务与钩子，学会用 ORM 高效且安全地访问数据库。', h: 6, docs: ['l3'] },
    { id: 'p04', stage: 1, t: 'Gin Web 框架与工程实践', d: '掌握路由、参数绑定、中间件、JWT 鉴权与项目分层，能独立搭起一个结构清晰的 REST API 服务。', h: 6, docs: ['l4'] },
    { id: 'p05', stage: 1, t: 'Go 进阶与 GORM 笔记对照', d: '结合自己整理的并发/OOP 与 GORM 笔记对照阅读，把系统讲解里的概念落到实际写法上。', h: 3, docs: ['d1', 'd2'] },

    // ---------- 阶段二：Solidity 合约开发 ----------
    { id: 'p06', stage: 2, t: 'Solidity 学习大纲通读', d: '通读完整学习笔记，覆盖数据类型、数组、映射、结构体、函数、修饰符与 EVM 基础概念。', h: 8, docs: ['d3'] },
    { id: 'p07', stage: 2, t: 'EVM 存储模型与 Gas 机制', d: '理解六个数据存放位置、storage 布局与打包、Gas 计价与 EIP-1559，建立"少写 storage"的优化直觉。', h: 4, docs: ['l5'] },
    { id: 'p08', stage: 2, t: '合约安全实践与常见漏洞', d: '掌握重入、访问控制、价格操纵、签名重放、代理升级等高频漏洞的原理与防护，配合 Ethernaut 复习。', h: 5, docs: ['l6'] },
    { id: 'p09', stage: 2, t: 'Hardhat 与 Foundry 工具链', d: '学会编译、测试、部署与调试：重点掌握 Foundry 的作弊码、fuzz 与不变量测试。', h: 5, docs: ['l7'] },
    { id: 'p10', stage: 2, t: 'Solidity 高频面试题自测', d: '用复习卡片过一遍 50 道高频题，先自己回答再展开参考答案，标记掌握情况。', h: 4, cards: 'd4' },

    // ---------- 阶段三：链上交互与 DApp ----------
    { id: 'p11', stage: 3, t: 'go-ethereum 架构笔记', d: '了解 goEth 客户端的核心模块与项目结构，明白 DApp 后端如何与节点交互。', h: 3, docs: ['d5', 'd6'] },
    { id: 'p12', stage: 3, t: 'RPC、账户与交易', d: '掌握连接节点、单位换算、查询区块与交易、构建签名并发送交易的完整流程。', h: 5, docs: ['l8'] },
    { id: 'p13', stage: 3, t: 'ABI 与合约绑定', d: '理解 ABI 编码与函数选择器，学会用 abigen 生成绑定、部署合约、读写方法与解析事件。', h: 5, docs: ['l9'] },
    { id: 'p14', stage: 3, t: 'DApp 前端：Ethers.js 与 MetaMask', d: '掌握连接钱包、读合约、发交易、监听事件与金额处理，打通合约-钱包-页面链路。', h: 5, docs: ['l10'] },
    { id: 'p15', stage: 3, t: 'DApp 全链路实战', d: '把合约部署到 Sepolia，写一个网页用 Ethers.js 连接 MetaMask、读取合约、发送交易并监听事件，跑通完整链路。', h: 6, docs: ['b10'] },

    // ---------- 阶段四：DeFi 协议实战 ----------
    { id: 'p16', stage: 4, t: 'MetaNodeStake 业务逻辑分析', d: '梳理质押主合约：资金池结构、奖励计算（accMetaNodePerST）、解质押锁定队列与权限控制。', h: 6, docs: ['d7'] },
    { id: 'p17', stage: 4, t: 'Foundry 迁移与测试', d: '把项目迁到 Foundry，记录编译测试部署的踩坑，并用 forge coverage 补齐质押/提现/领奖/暂停等分支测试。', h: 8, docs: ['d8', 'd9'] },
    { id: 'p18', stage: 4, t: 'Uniswap V2 原理六连', d: '按顺序读六篇笔记：计算原理 → 手续费 → 流动性 → 无常损失 → 闪电贷 → TWAP，公式要自己推一遍。', h: 10, docs: ['d10', 'd11', 'd12', 'd13', 'd14', 'd15'] },
    { id: 'p19', stage: 4, t: 'Uniswap V2 问答自测', d: '用复习卡片回答 AMM、滑点、三明治攻击、无常损失、Core/Periphery 接口七个问题。', h: 3, cards: 'd16' },
    { id: 'p20', stage: 4, t: 'Uniswap V3 问答自测', d: '回答 V3 六问：集中流动性优势、tick 与价格关系、tick spacing 与费率的对应。', h: 4, cards: 'd17' },
    { id: 'p21', stage: 4, t: 'ERC / EIP 标准整理', d: '通过在线速查手册学习常用标准（DEX / 借贷 / NFT / 钱包 / AI+Web3 场景），掌握关键接口方法与选型依据。', h: 3, link: { name: 'ERC / EIP 标准速查手册', url: 'https://ustbmz.github.io/ERC/' } },
    { id: 'p22', stage: 4, t: '安全实战：Ethernaut 闯关', d: '完成 Ethernaut 推荐的 8 关并逐关复盘，之后挑战 Damn Vulnerable DeFi；对照常见漏洞清单检查自己写过的合约。', h: 8, docs: ['b11'] },

    // ---------- 阶段五：项目拆解与输出 ----------
    { id: 'p23', stage: 5, t: '拆解方法论：从数据定义开始', d: '先固定套路：读 README 与部署脚本列出合约 → 从数据定义看业务 → 跟主线流程 → 找风控边界 → 画架构图。后面的项目都照这套流程走。', h: 2, docs: ['b18'] },
    { id: 'p24', stage: 5, t: 'Pledge · 固定利率借贷全景', d: '注意它本质是「借贷协议」不是质押：管理员建池定死利率与期限 → 放款方存稳定币 / 借款方抵押 → settle() 一次性撮合 → 到期 finish() 或抵押不足 liquidate() 清算。核心是池子状态机。', h: 6, docs: ['d18', 'd19', 'p2'] },
    { id: 'p25', stage: 5, t: 'NFTMarket（EasySwap）· 订单生命周期与托管模型', d: '上架即托管：挂单时 NFT 或 ETH 真的进入托管合约 → 撮合时只允许买卖一方发起 → 结算按协议费抽成。重点看订单结构、红黑树价格档位与资金流向。', h: 6, docs: ['d20', 'd21', 'p1'] },
    { id: 'p26', stage: 5, t: '永续合约 · paper/credit 账本模型', d: '最硬的骨头。先只抓一个概念：账户余额就是 (paper, reducedCredit) 两个 int128，净值 = Σcredit + Σ(paper × markPrice)；资金费率用一个全局累计值影响所有仓位。', h: 8, docs: ['d22', 'd23'] },
    { id: 'p27', stage: 5, t: 'market-match · 撮合引擎核心拆解', d: '看中心化交易所撮合引擎：订单簿结构、价格优先与时间优先、撮合流程、WAL 与恢复。结合交易系统原理笔记对照阅读。', h: 6, docs: ['d24', 'd25', 'p5'] },
    { id: 'p28', stage: 5, t: '输出：架构图 + 讲解练习', d: '对照四项目整体总结，每个项目产出一张架构图（前端 / 后端 / 合约三列 + 数据流箭头）和一页模块职责表，再各写 3 条「审计发现」。然后讲给别人听——能讲明白才算真的学会。', h: 6, docs: ['d26'] },
    { id: 'p29', stage: 5, t: '毕业后方向：选择深入的路线', d: '合约安全审计、协议开发、链上后端与索引、L2 与跨链——了解每个方向要补什么、怎么练、做什么作品。', h: 1, docs: ['b12'] },
  ],
};
