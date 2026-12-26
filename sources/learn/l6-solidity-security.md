# Solidity 安全实践与常见漏洞

> 学习资料 · Solidity 合约开发阶段。合约一旦部署难以修改，安全是第一优先级。这里按"漏洞类型 → 原理 → 防护"整理高频问题，配合 Ethernaut 闯关复习。

## 1. 重入攻击（Reentrancy）

**原理**：合约 A 调用外部合约 B 时，控制权交给 B；B 在 A 状态更新前再次回调 A 的取款函数，反复提取。

```solidity
// 危险：先转账后记账
function withdraw() public {
    uint amt = balances[msg.sender];
    (bool ok, ) = msg.sender.call{value: amt}("");
    require(ok);
    balances[msg.sender] = 0; // 太晚了
}
```

**防护**：

- **Checks-Effects-Interactions**：先检查、再改状态、最后外部调用。
- 用 `ReentrancyGuard` 的 `nonReentrant` 修饰。
- 用 `transfer` / `send`（ gas 限制）替代 `call`，但更推荐前两种。

```solidity
function withdraw() public nonReentrant {
    uint amt = balances[msg.sender];
    balances[msg.sender] = 0; // 先记账
    (bool ok, ) = msg.sender.call{value: amt}(""); // 后转账
    require(ok);
}
```

## 2. 访问控制缺失

**原理**：关键函数没限制调用者，任何人都能调用。

**防护**：

- 用 `onlyOwner` / `onlyRole` 修饰符。
- 继承 OpenZeppelin 的 `Ownable` / `AccessControl`。
- 敏感操作（改参数、暂停、提款）必须校验权限。

## 3. 整数溢出与下溢

Solidity 0.8 起内置溢出检查，超出范围自动 revert。但要注意：

- 0.8 之前用 SafeMath；老代码仍可能中招。
- `unchecked` 块会关闭检查，只在确知安全时使用。
- 显式类型转换可能截断（如 `uint256` 转 `uint8`）。

## 4. 预言机与价格操纵

**原理**：用 AMM 的即时价格（spot price）作为预言机，攻击者用闪电贷瞬间拉高/压低价格，操纵清算或铸造。

**防护**：

- 用 Chainlink 等去中心化预言机。
- 用 TWAP（时间加权平均价），拉长操纵成本。
- 设置价格偏离阈值、成交量上限。

## 5. 前端运行（Front-running）与三明治攻击

**原理**：交易在内存池中可见，攻击者抢先交易（front-run）或前后夹击（sandwich）牟利。

**防护**：

- 设置滑点上限、deadline。
- 提交-揭示（commit-reveal）方案。
- 使用私有交易池 / MEV 保护。

## 6. 签名相关漏洞

| 问题 | 原因 | 防护 |
|---|---|---|
| 重放攻击 | 签名可重复使用 | 加 nonce、链 id、过期时间 |
| 签名碰撞 | 未校验 `v`/`s` 范围 | 限制 s 在下半区，校验 v |
| 跨域重放 | 未绑定合约地址/链 | EIP-712 域分隔（domain separator） |
| `ecrecover` 返回 0 | 签名无效时返回零地址 | 显式判断 `signer != address(0)` |

EIP-712 结构化签名是链下订单（如永续合约）的标准做法，域分隔里包含 name/version/chainId/verifyingContract，防止跨合约、跨链重放。

## 7. 代理合约与升级风险

**原理**：代理模式把逻辑与存储分离，通过 `delegatecall` 调用实现合约。风险点：

- **存储槽冲突**：代理与实现的变量声明顺序必须一致，否则覆盖。
- **未初始化实现合约**：实现合约的 `initialize` 没锁，被抢先初始化接管。
- **函数选择器冲突**：代理的管理函数与业务函数撞名。

**防护**：使用 OpenZeppelin 的 UUPS / Transparent 代理；实现合约构造函数里 `_disableInitializers()`；遵循存储间隙（storage gap）。

## 8. 其他高频问题

- **tx.origin 鉴权**：用 `tx.origin` 判断权限会被钓鱼合约利用，改用 `msg.sender`。
- **低级调用返回值未检查**：`call`/`send`/`delegatecall` 返回 bool，必须检查。
- **拒绝服务（DoS）**：遍历数组做转账，某个地址永远失败会卡死整个函数；用拉取式（pull）而非推送式（push）支付。
- **时间戳依赖**：`block.timestamp` 可被矿工小幅操纵，别用于关键随机或精确时间判断。
- **随机数可预测**：链上无真正随机，用 Chainlink VRF 或 commit-reveal。

## 9. 安全开发清单

- 使用 OpenZeppelin 标准库，不重复造轮子。
- 遵循 Checks-Effects-Interactions。
- 关键函数加访问控制与 `nonReentrant`。
- 外调用一律检查返回值。
- 单元测试 + 模糊测试 + 覆盖率；上生产前做审计。
- 用 Slither、Mythril 等静态分析工具扫描。

## 10. 自检

- [ ] 能讲清重入攻击发生的前提，并用 CEI 模式修复
- [ ] 能解释 EIP-712 域分隔如何防重放
- [ ] 能说出代理合约的三个典型风险
- [ ] 能解释为什么不要用 `tx.origin` 做鉴权
