# BlockchainStudy · 区块链开发工程师复习站

把「区块链开发工程师系统课程」的学习笔记、原理讲解与补缺教程整理成一个可自学的静态网站：
**53 篇文档 + 63 张复习卡片 + 38 步引导式学习路径 + 95 道面试题**，纯前端、无后端、可离线打开。

内容按 **6 个学习阶段**组织，只保留学习资料——**不含老师任务书、作业代码和阶段测验**，按阶段循序渐进地学。

支持**中英双语**：顶栏「中 / EN」按钮一键切换，语言记忆在本地；导航、路径、题库、卡片、原理讲解、搜索与进度界面均为双语。**文档正文刻意保留中文原文**（技术笔记含大量中文语境与专有表述），仅标题、界面与路径文案英文化。

在线访问：<https://ustbmz.github.io/BlockchainStudy/>

> 部署方式：GitHub Pages 从 `main` 分支根目录直接发布（仓库根即站点根），`.nojekyll` 关闭 Jekyll 处理，推送即生效。

---

## 功能

- **学习路径**：38 步有序路线，从「阶段 0 · 区块链基础」（含原理动画）开始，横跨 6 个阶段。每步含目标说明、预计时长、关联资料；支持「未开始 / 进行中 / 已完成」三态、阶段进度条与总进度环。「开始学习 / 继续学习」会直接打开该步第一份资料；资料页顶部显示「属于路径第 N 步」，底部可「完成本步，进入下一步」。路径最后是「毕业后方向」
- **复习卡片**：Uniswap V2/V3 问答、Solidity 面试题拆成卡片，默认隐藏答案，先看问题、点击展开答案自测，可标记「已掌握」
- **面试中心**：13 个专题共 95 道面试题。支持分类/掌握度筛选、关键词搜索、🎲 模拟面试（计时、错题优先）
- **文档阅读**：Markdown 渲染、目录锚点、Go / Solidity 代码高亮、KaTeX 数学公式、Mermaid 图
- **全文搜索**：搜文档、复习卡片和面试题，命中高亮，分类显示中文名
- **进度记录**：阅读进度与卡片掌握状态存浏览器 localStorage；文档标记已读后，路径中对应步骤自动标为进行中
- **进度总览**：侧栏「进度总览」查看整体进度（学习路径 50% + 文档 20% + 卡片 15% + 面试题 15%），支持导出 / 导入进度文件；顶栏百分比显示整体进度
- **严格模式**：开启后按顺序解锁，只有完成当前步才能进入下一步（适合零基础照着走）
- **键盘操作**：侧栏、卡片、资料标签等可点击区域支持 Tab 聚焦与 Enter / 空格触发
- **中英双语**：顶栏一键切换；除文档正文保留中文外，全站界面与结构化内容（导航/路径/题库/卡片/原理/搜索/进度）同步英文化，进度与语言偏好本地持久化

## 目录结构

```
index.html          入口
css/style.css       全站样式
js/i18n.js          语言层：语言状态/切换、中英 UI 字典、按语言加载数据、DOM 文案翻译
js/content.js       构建产物：全部文档内容与元信息（中文）
js/content.en.js    英文平行数据：标题/界面英文化，文档正文保留中文原文
js/path.js          学习路径数据（38 步 / 6 阶段，资料用文档 id 引用，中文）
js/path.en.js       英文学习路径
js/app.js           路由、渲染、进度与搜索逻辑
js/interview.js     面试题库（13 分类 / 95 题，中文）
js/interview.en.js  英文面试题库（id 与中文版一致）
js/principle-detail.js  面试题「原理讲解」详细版（中文）
js/principle-detail.en.js  英文原理讲解
build.js            构建脚本：生成中文 js/content.js 等；不覆盖 .en.js 英文文件
sources/learn/      补缺系统讲解：Go 基础/并发/GORM/Gin、EVM/Gas/安全/工具链、RPC/ABI/DApp 前端（10 篇）
sources/basics/     阶段 0 基础课程、DApp 全链路实战、安全实战、毕业后方向、项目拆解模板
sources/principles/ 原理笔记：密码学、网络与存储、交易系统原理
vendor/             marked / highlight.js / KaTeX / mermaid（已本地化，离线可用）
```

## 本地运行

直接双击 `index.html` 即可；或起一个静态服务：

```bash
python3 -m http.server 8765 --bind 127.0.0.1
# 打开 http://127.0.0.1:8765
```

## 重建内容

`js/content.js` 已随仓库提交，无需重建即可使用。笔记更新后想同步到网站：

```bash
node build.js
# 旧笔记素材不在默认位置时：
ANS_DIR=/path/to/homeWork node build.js
```

> 旧笔记素材（我的学习笔记目录）没有放进本仓库，站点内容以构建产物 `js/content.js` 的形式提交，因此克隆下来即可直接运行。源文件缺失时，构建会沿用上次构建的内容。
>
> 补缺讲解、阶段 0、实战与原理笔记分别在 `sources/learn/`、`sources/basics/`、`sources/principles/`，直接编辑这些 Markdown 后重新 `node build.js` 即可。
>
> 学习路径 `js/path.js` 里的资料请用文档 id 引用（如 `'l1'`、`'b1'`、`'d5'`）。
>
> 英文平行数据 `js/*.en.js` 由构建脚本之外的映射生成，中文内容变动后需同步英文文件（标题/路径文案英文化，正文保留中文）。

## 学习阶段

| 阶段 | 内容 |
|---|---|
| 00 区块链基础（零基础起点） | 原理动画、区块链是什么、哈希与 Merkle 树、公私钥/签名/地址/助记词、钱包与交易、UTXO 与账户模型、共识与 51% 攻击、Gas/nonce/区块浏览器、测试网与 MetaMask 实操 |
| 01 Go 后端工程（后端方向必修） | 基础语法、并发编程、GORM、Gin Web 框架系统讲解 + Go 进阶/GORM 笔记 |
| 02 Solidity 合约开发 | 学习大纲、EVM 存储与 Gas、合约安全、Hardhat/Foundry 工具链、50 道高频题自测 |
| 03 链上交互与 DApp | go-ethereum 架构、RPC/账户/交易、ABI 与合约绑定、Ethers.js + MetaMask、DApp 全链路实战 |
| 04 DeFi 协议实战 | MetaNodeStake 分析与 Foundry 迁移测试、Uniswap V2 六讲与 V2/V3 问答、ERC/EIP 标准速查（外链）、Ethernaut 安全实战 |
| 05 项目拆解与输出 | 拆解方法论、Pledge、NFTMarket（EasySwap）、MetaNode 永续、market-match 撮合引擎、四项目对照总结、毕业后方向 |

## 技术说明

- 零构建依赖（构建脚本仅用 Node 内置模块），前端库全部本地化
- 路由基于 URL hash（`#/home`、`#/path`、`#/doc/:id`、`#/cards/:docId`、`#/search/:q`、`#/interview`、`#/principles`、`#/motion`、`#/projects`、`#/progress`），部署到任意静态托管均可直接使用
