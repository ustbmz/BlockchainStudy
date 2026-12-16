# BlockchainStudy · 区块链开发工程师复习站

把「区块链开发工程师系统课程」的作业要求、作业答案与学习笔记整理成一个可自学的静态网站：
**97 篇文档 + 63 张复习卡片 + 52 步引导式学习路径 + 95 道面试题**，纯前端、无后端、可离线打开。

在线访问：<https://ustbmz.github.io/BlockchainStudy/>

> 部署方式：GitHub Pages 从 `main` 分支根目录直接发布（仓库根即站点根），`.nojekyll` 关闭 Jekyll 处理，推送即生效。

---

## 功能

- **学习路径**：52 步有序路线，从「阶段 0 · 区块链基础」（含原理动画）开始，横跨 6 个阶段。每步含目标说明、预计时长、关联资料；支持「未开始 / 进行中 / 已完成」三态、阶段进度条与总进度环。「开始学习 / 继续学习」会直接打开该步第一份资料；资料页顶部显示「属于路径第 N 步」，底部可「完成本步，进入下一步」。每个阶段末尾有小测验 / 小作业与验收标准，路径最后是「毕业后方向」
- **复习卡片**：Uniswap V2/V3 问答、Solidity 面试题拆成卡片，默认隐藏答案，先看问题、点击展开答案自测，可标记「已掌握」
- **面试中心**：11 个专题共 95 道交易系统面试题。支持分类/掌握度筛选、关键词搜索、🎲 模拟面试（计时、错题优先）
- **文档阅读**：Markdown 渲染、目录锚点、Go / Solidity 代码高亮、KaTeX 数学公式、Mermaid 图
- **全文搜索**：搜文档、复习卡片和面试题，命中高亮，分类显示中文名
- **进度记录**：阅读进度与卡片掌握状态存浏览器 localStorage；文档标记已读后，路径中对应步骤自动标为进行中
- **进度总览**：侧栏「进度总览」查看整体进度（学习路径 50% + 文档 20% + 卡片 15% + 面试题 15%），支持导出 / 导入进度文件；顶栏百分比显示整体进度
- **严格模式**：开启后按顺序解锁，只有完成当前步才能进入下一步（适合零基础照着走）
- **键盘操作**：侧栏、卡片、资料标签等可点击区域支持 Tab 聚焦与 Enter / 空格触发

## 目录结构

```
index.html          入口
css/style.css       全站样式
js/content.js       构建产物：全部文档内容与元信息
js/path.js          学习路径数据（52 步，资料用文档 id 引用）
js/app.js           路由、渲染、进度与搜索逻辑
js/interview.js     面试题库（11 分类 / 95 题，来源：Study/cex-go/面试题-交易系统60问.md 与 sources/interview/）
js/principle-detail.js  面试题「原理讲解」详细版
build.js            构建脚本：生成 js/content.js；并检查学习路径引用，找不到文档时报错退出
sources/teacher/    课程任务书源素材
sources/basics/     阶段 0 基础课程、各阶段小测验、DApp 全链路实战、安全实战、毕业后方向、项目拆解模板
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
# 素材不在默认位置时：
HW_DIR=/path/to/HomeworkList ANS_DIR=/path/to/homeWork node build.js
```

> 源素材（老师作业目录 + 我的作业答案目录）没有放进本仓库，站点内容以构建产物 `js/content.js` 的形式提交，因此克隆下来即可直接运行。源文件缺失时，构建会沿用上次构建的内容。
>
> 新增的阶段 0、测验、实战与原理笔记内容在 `sources/basics/`、`sources/principles/`，直接编辑这些 Markdown 后重新 `node build.js` 即可。
>
> 学习路径 `js/path.js` 里的资料请用文档 id 引用（如 `'d61'`、`'b1'`）。

## 课程阶段

| 阶段 | 内容 |
|---|---|
| 00 区块链基础（零基础起点） | 原理动画、区块链是什么、哈希与 Merkle 树、公私钥/签名/地址/助记词、钱包与交易、UTXO 与账户模型、共识与 51% 攻击、Gas/nonce/区块浏览器、测试网与 MetaMask 实操、阶段小测验 |
| 01 Golang 后端基础（后端方向必修） | Go 语法、并发、GORM、Gin、个人博客系统大作业、阶段小测验 |
| 02 Solidity 智能合约基础 | 语法与 EVM 存储、50 道面试题、三个作业合约、阶段小测验 |
| 03 后端实战 Go-Ethereum | 架构笔记、查询区块、发送交易、合约部署与调用、DApp 全链路实战、阶段小测验 |
| 04 合约实战 | MetaNodeStake 分析与 Foundry 迁移测试、Uniswap V2 笔记与 V2/V3 问答、ERC/EIP 标准速查（外链）、安全实战（Ethernaut）、阶段小测验 |
| 05 项目拆解 | 拆解模板、Pledge、NFTMarket（EasySwap）、MetaNode 永续、market-match 撮合引擎、阶段小测验、毕业后方向 |

## 技术说明

- 零构建依赖（构建脚本仅用 Node 内置模块），前端库全部本地化
- 路由基于 URL hash（`#/home`、`#/path`、`#/doc/:id`、`#/cards/:docId`、`#/search/:q`、`#/interview`、`#/principles`、`#/motion`、`#/projects`、`#/progress`），部署到任意静态托管均可直接使用
