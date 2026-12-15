/* 学习路径数据：按顺序的步骤清单
   - docs / cards：优先用文档 id 引用（如 'd61'、'b1'），也兼容旧写法 "章节id/文档标题"
   - stage：0 = 阶段 0 区块链基础，1~5 = 课程五个阶段
   - motion: true 表示这一步是原理动画（外链动画学堂），进度同样记录在路径里
   - quiz: true 表示阶段小测验 / 小作业
   构建时 node build.js 会检查所有引用，找不到对应文档会直接报错。 */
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
    { id: 'z02', stage: 0, t: '哈希与 Merkle 树', d: '理解哈希的性质、区块链在哪些地方用到哈希，以及 Merkle 树如何用少量哈希证明某笔交易在区块里。', h: 2, docs: ['b2'] },
    { id: 'z03', stage: 0, t: '公私钥、签名、地址与助记词', d: '理解私钥、公钥、地址的推导关系，数字签名证明了什么，以及助记词为什么必须离线保管。', h: 2, docs: ['b3'] },
    { id: 'z04', stage: 0, t: '钱包与交易', d: '钱包保存的是私钥而不是币；认识一笔以太坊交易的各个字段和三种用途。', h: 1, docs: ['b4'] },
    { id: 'z05', stage: 0, t: '比特币 UTXO 与以太坊账户模型', d: '对比两种记账方式，认识以太坊的外部账户与合约账户。', h: 1, docs: ['b5'] },
    { id: 'z06', stage: 0, t: '共识机制：PoW、PoS 与 51% 攻击', d: '理解为什么需要共识、PoW 和 PoS 如何工作、51% 攻击能做什么不能做什么。', h: 2, docs: ['b6'] },
    { id: 'z07', stage: 0, t: 'Gas、nonce 与区块浏览器', d: '理解 Gas 与 EIP-1559 交易费、账户 nonce 的作用，学会在区块浏览器上看懂一笔交易。', h: 1, docs: ['b7'] },
    { id: 'z08', stage: 0, t: '测试网与 MetaMask 实操', d: '安装 MetaMask，切换到 Sepolia，领取测试币，发出第一笔链上交易并在区块浏览器中查看。', h: 2, docs: ['b8'] },
    { id: 'z09', stage: 0, t: '阶段 0 小测验与小作业', d: '10 道测验题 + 动手作业，对照验收标准检查自己是否掌握了区块链基础。', h: 1, docs: ['b9'], quiz: true },

    // ---------- 阶段一：Golang 后端基础 ----------
    { id: 'p01', stage: 1, t: '读懂任务书与课程地图', d: '先读老师的任务书：了解三个学习阶段、作业提交方式（GitHub 仓库）和推荐资料，建立整体认知。', h: 2, docs: ['t-go'] },
    { id: 'p02', stage: 1, t: 'Go 基础语法 + 算法练习', d: '掌握流程控制、函数、值与引用类型；用 LeetCode 数组专题练手：两数之和、去重、区间合并、加一。', h: 10, docs: ['d1', 'd2', 'd4', 'd6'] },
    { id: 'p03', stage: 1, t: 'Go 进阶：OOP 与指针', d: '理解结构体、方法、接口与组合，搞清值传递与指针的区别，这是读框架源码的基本功。', h: 6, docs: ['d7', 'd11', 'd12'] },
    { id: 'p04', stage: 1, t: '并发编程：goroutine / channel / 锁', d: '掌握 goroutine 启动与退出、channel 收发与 select、互斥锁与等待组，理解 CSP 并发模型。', h: 8, docs: ['d8', 'd9', 'd10'] },
    { id: 'p05', stage: 1, t: 'GORM 数据库开发', d: '从 SQL 到 ORM：模型定义、钩子函数、常见查询写法，能独立完成建表与增删改查。', h: 8, docs: ['d13', 'd14', 'd15', 'd16'] },
    { id: 'p06', stage: 1, t: 'Gin 大作业：个人博客系统', d: '综合运用：JWT 鉴权、中间件、文章与评论接口，完成博客系统并跑通测试，对照实现指南复盘。', h: 12, docs: ['d17', 'd18', 'd19'] },
    { id: 'p06q', stage: 1, t: '阶段 1 小测验与小作业', d: '用 6 道测验题检查 Go、并发、GORM、Gin 的掌握情况，并按验收标准检查博客系统大作业。', h: 1, docs: ['b13'], quiz: true },

    // ---------- 阶段二：Solidity 智能合约基础 ----------
    { id: 'p07', stage: 2, t: 'Solidity 基础语法与 EVM 存储', d: '通读学习大纲前半部分：数据类型、数组、映射、结构体、函数、修饰符；用 Remix 写简单代币合约。', h: 10, docs: ['t-solidity', 'd27'] },
    { id: 'p08', stage: 2, t: '进阶：继承 / 库 / 事件 / 安全', d: '学习合约继承、库合约、错误处理、Gas 优化与常见漏洞，为 NFT 市场实战做准备。', h: 8, docs: ['d27'] },
    { id: 'p09', stage: 2, t: '开发框架：Hardhat 与 Foundry', d: '从 Remix 过渡到专业工具链：编译、测试、部署脚本。新项目优先选 Foundry。', h: 6, docs: ['t-solidity'] },
    { id: 'p10', stage: 2, t: '作业 1：算法合约', d: '用 Solidity 实现二分查找、打标记、合并有序数组，体会 EVM 下的算法写法差异。', h: 6, docs: ['d29', 'd30', 'd31'] },
    { id: 'p11', stage: 2, t: '作业 2：求助水池 BeggingContract', d: '实现可接收 ETH 捐赠、记录捐赠者与提款的合约，练习 payable、事件与修饰符。', h: 4, docs: ['d32'] },
    { id: 'p12', stage: 2, t: '作业 3：NFT 拍卖市场（含升级）', d: '完整项目：NFT 拍卖 + Chainlink 预言机出价 + 代理可升级（NftAuctionV2），跑通 Foundry 测试。', h: 12, docs: ['d33', 'd36', 'd38', 'd34'] },
    { id: 'p13', stage: 2, t: '面试题自测：50 道高频题', d: '用复习卡片模式过一遍 Solidity 高频面试题，先自己回答再展开参考答案，标记掌握情况。', h: 4, cards: 'd28' },
    { id: 'p13q', stage: 2, t: '阶段 2 小测验与小作业', d: '用测验题检查 Solidity 核心概念与常见漏洞，独立完成求助水池合约及 Foundry 测试。', h: 2, docs: ['b14'], quiz: true },

    // ---------- 阶段三：后端实战 Go-Ethereum ----------
    { id: 'p14', stage: 3, t: '理解 go-ethereum 架构', d: '了解 goEth 客户端的核心模块与项目结构，明白 DApp 后端如何与节点交互。', h: 3, docs: ['t-backend', 'd39', 'd40'] },
    { id: 'p15', stage: 3, t: '连接节点与基础操作', d: '通过架构笔记掌握 RPC 客户端连接、账户与签名、ETH 单位换算（Wei/Gwei/ETH）等基础操作概念。', h: 3, docs: ['d39', 'd40'] },
    { id: 'p16', stage: 3, t: '查询区块实战', d: '实现按高度/哈希查询区块与交易，理解区块数据结构与 raw JSON-RPC 调用。', h: 4, docs: ['d44', 'd45', 'd46'] },
    { id: 'p17', stage: 3, t: '构建并发送交易', d: '构建交易、EOA 签名、估算 Gas、广播交易并用测试验证发送逻辑。', h: 5, docs: ['d47', 'd48'] },
    { id: 'p18', stage: 3, t: '合约部署与调用（counter）', d: '解析合约 ABI、生成 Go 绑定，完成 Counter 合约的部署、读写调用闭环。', h: 5, docs: ['d41', 'd43'] },
    { id: 'p18d', stage: 3, t: 'DApp 全链路实战：部署到 Sepolia + Ethers.js + MetaMask', d: '把合约部署到 Sepolia，写一个网页用 Ethers.js 连接 MetaMask、读取合约、发送交易并监听事件，跑通合约、钱包、页面的完整链路。', h: 6, docs: ['b10'] },
    { id: 'p18q', stage: 3, t: '阶段 3 小测验与小作业', d: '检查 JSON-RPC、交易发送流程与 ABI 的理解，完成一个用 Go 查询交易详情的小工具。', h: 2, docs: ['b15'], quiz: true },

    // ---------- 阶段四：合约实战 ----------
    { id: 'p19', stage: 4, t: 'MetaNodeStake 业务逻辑分析', d: '梳理质押主合约：资金池结构、奖励计算（accMetaNodePerST）、解质押锁定队列与权限控制。', h: 6, docs: ['d49', 'd50'] },
    { id: 'p20', stage: 4, t: 'Foundry 迁移', d: '把 Hardhat 项目迁到 Foundry：依赖管理、forge 编译测试部署，记录踩坑与解决方案。', h: 8, docs: ['d51'] },
    { id: 'p21', stage: 4, t: '补充测试用例（覆盖率 ≥ 80%）', d: '用 forge coverage 统计覆盖率，补齐质押/提现/领奖/暂停等分支测试。', h: 8, docs: ['d52'] },
    { id: 'p22', stage: 4, t: 'Uniswap V2 原理六连', d: '按顺序读六篇笔记：计算原理 → 手续费 → 流动性 → 无常损失 → 闪电贷 → TWAP，公式要自己推一遍。', h: 10, docs: ['d53', 'd54', 'd55', 'd56', 'd57', 'd58'] },
    { id: 'p23', stage: 4, t: 'Uniswap V2 问答自测', d: '用复习卡片回答 AMM、滑点、三明治攻击、无常损失、Core/Periphery 接口七个问题。', h: 3, cards: 'd59' },
    { id: 'p24', stage: 4, t: 'Uniswap V3：集中流动性与 tick', d: '回答 V3 六问：集中流动性优势、tick 与价格关系、tick spacing 与费率的对应。', h: 4, cards: 'd60' },
    { id: 'p25', stage: 4, t: 'ERC / EIP 标准整理', d: '通过在线速查手册学习常用标准（DEX / 借贷 / NFT / 钱包 / AI+Web3 场景），掌握关键接口方法与选型依据。', h: 3, link: { name: 'ERC / EIP 标准速查手册', url: 'https://ustbmz.github.io/ERC/' } },
    { id: 'p25s', stage: 4, t: '安全实战：Ethernaut 闯关与漏洞清单', d: '完成 Ethernaut 推荐的 8 关并逐关复盘，之后挑战 Damn Vulnerable DeFi；对照常见漏洞清单检查自己写过的合约。', h: 8, docs: ['b11'] },
    { id: 'p25q', stage: 4, t: '阶段 4 小测验与小作业', d: '检查质押合约、Foundry 测试与 Uniswap V2/V3 原理的掌握情况，按验收标准核对覆盖率。', h: 1, docs: ['b16'], quiz: true },

    // ---------- 阶段五：项目拆解 ----------
    { id: 'p26', stage: 5, t: '拆解方法论：5 步读陌生 Web3 项目', d: '先固定套路：读 README 与部署脚本列出合约 → 从用户操作找入口方法 → 跟一遍资金流 → 找事件与后端同步 → 画出架构图。后面的项目都照这套流程走。', h: 2, docs: ['b18', 't-project'] },
    { id: 'p27', stage: 5, t: 'Pledge · 固定利率借贷全景', d: '注意它本质是「借贷协议」不是质押：管理员建池定死利率与期限 → 放款方存稳定币 / 借款方抵押 → settle() 一次性撮合双方成交额 → 领 spToken/jpToken 凭证 → 到期 finish() 卖抵押物还本息，或抵押不足时 liquidate() 清算。核心是池子状态机。', h: 6, docs: ['d61', 'd62'] },
    { id: 'p28', stage: 5, t: 'Pledge · 后端双服务与链上同步', d: 'Go 两个进程分工：api 对外提供池子/持仓查询，schedule 轮询链上状态并自动发 settle / finish / liquidate 交易（链上没有定时器，全靠它驱动状态机）。重点看项目拆解文档中的后端部分：同步了哪些表、如何配置 MySQL 与 Redis。', h: 5, docs: ['d62'] },
    { id: 'p29', stage: 5, t: 'NFTMarket（EasySwap）· 订单生命周期与托管模型', d: '上架即托管（和 Seaport 链下签名相反）：挂单时 NFT 或 ETH 真的进入托管合约 → 撮合时只允许买卖一方发起 → 结算按协议费抽成。重点看订单结构、撮合场景的价格与资金流向。', h: 6, docs: ['d63', 'd64'] },
    { id: 'p30', stage: 5, t: 'NFTMarket（EasySwap）· 红黑树价格档位精读', d: '链上订单簿的核心：用红黑树按价格排序，同一价格的订单按先到先得排队。结合原理笔记《红黑树与跳表》对照阅读。', h: 6, docs: ['d63', 'p1'] },
    { id: 'p31', stage: 5, t: '永续合约 · paper/credit 账本模型', d: '最硬的骨头。先只抓一个概念：账户余额就是 (paper, reducedCredit) 两个 int128，净值 = Σcredit + Σ(paper × markPrice)；资金费率用一个全局累计值 fundingRate 零遍历影响所有仓位。', h: 8, docs: ['d65', 'd66'] },
    { id: 'p32', stage: 5, t: '永续合约 · 撮合、验签与清算风控', d: '链下撮合 + 链上结算：EIP-712 订单（info 字段位编码费率/过期/nonce）→ 白名单引擎撮合 → 任何人提交 trade 上链验签算账 → require(isAllSafe)。清算按折扣接仓、保险费进保险账户、坏账走 handleBadDebt。', h: 8, docs: ['d66', 'd65'] },
    { id: 'p32m', stage: 5, t: 'market-match · 撮合引擎核心拆解', d: '看中心化交易所撮合引擎：订单簿结构、价格优先与时间优先、撮合流程、WAL 与恢复。先读核心拆解学习笔记，再读项目拆解文档。', h: 6, docs: ['d67', 'd68'] },
    { id: 'p33', stage: 5, t: '输出：架构图 + 讲解练习', d: '每个项目产出一张架构图（前端 / 后端 / 合约三列 + 数据流箭头）和一页模块职责表，再各写 3 条「审计发现」。然后讲给别人听——能讲明白才算真的学会。', h: 6, docs: ['b18', 'd69'] },
    { id: 'p33q', stage: 5, t: '阶段 5 小测验与小作业', d: '检查项目拆解方法、链上同步、撮合规则与永续合约基础概念，完成三个项目的架构图作业。', h: 2, docs: ['b17'], quiz: true },
    { id: 'p34', stage: 5, t: '毕业后方向：选择深入的路线', d: '合约安全审计、协议开发、链上后端与索引、L2 与跨链——了解每个方向要补什么、怎么练、做什么作品。', h: 1, docs: ['b12'] },
  ],
};
