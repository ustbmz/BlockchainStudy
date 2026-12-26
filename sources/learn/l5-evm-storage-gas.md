# EVM 存储模型与 Gas 机制

> 学习资料 · Solidity 合约开发阶段。理解 EVM 的"数据放在哪、读写要花多少 gas"，是写好合约、做 gas 优化、避开安全坑的地基。

## 1. 数据的六个存放位置

| 位置 | 生命周期 | 成本 | 说明 |
|---|---|---|---|
| Storage | 永久，上链 | 最贵 | 合约状态变量 |
| Memory | 函数调用期间 | 中等 | 运行时分配，调用结束释放 |
| Calldata | 只读，调用数据 | 便宜 | 外部函数参数，不可修改 |
| Stack | 指令执行 | 极便宜 | EVM 栈，最多 1024 层 |
| Code | 永久 | — | 合约字节码 |
| Log | 永久（事件） | 较便宜 | 事件日志，合约无法读取 |

**核心结论**：storage 是稀缺资源（每个 slot 32 字节），写入最贵；能放 memory/calldata 就别放 storage。

## 2. Storage 布局与打包

状态变量按声明顺序占据 slot，每个 slot 32 字节。多个小变量可以**打包**进同一个 slot 省钱：

```solidity
contract Packed {
    uint128 a;  // slot 0 前半
    uint128 b;  // slot 0 后半 → 与 a 共享一个 slot
    uint256 c;  // slot 1
}
```

- `uint8` + `bool` + `address` 等小类型相邻声明可打包。
- 结构体、数组的元素从新 slot 开始。
- mapping 和动态数组占用一个 slot 存"位置"，实际数据按哈希散列到别处。

**优化技巧**：把频繁一起读写的字段放相邻，利用打包；把不常改的常量写成 `constant` / `immutable`（不占 storage）。

## 3. Gas 是什么

Gas 是 EVM 工作的计量单位，衡量一笔交易消耗的计算与存储资源。

```
交易手续费 = gasUsed × gasPrice
EIP-1559 后 = gasUsed × (baseFee + priorityFee)
```

- **gasUsed**：实际消耗量。
- **baseFee**：协议定的基础费，随网络拥堵动态调整，会被销毁。
- **priorityFee（tip）**：给矿工/验证者的小费，加速打包。
- **gasLimit**：用户愿意支付的上限，用不完退还，超出则交易失败（已消耗不退）。

## 4. 常见操作的 gas 量级

| 操作 | 大致 gas |
|---|---|
| 加法/减法 | 3–5 |
| 乘法/除法 | 5–10 |
| `keccak256`（每 32 字节） | 30 + 6/word |
| 读 storage（`SLOAD`） | ~2100（冷） |
| 写 storage 从 0 到非 0（`SSTORE`） | ~20000 |
| 修改 storage | ~2900 |
| 发事件 `LOG` | 375 + 主题/数据 |
| 一次外部调用 | ~700+ |

数量级感受：**一次 SSTORE 顶得上几千次算术运算**。所以 gas 优化的重点几乎总是"少写 storage"。

## 5. 省 gas 的实用技巧

```solidity
// 1. 用 calldata 代替 memory（外部函数只读参数）
function f(uint[] calldata arr) external { ... }

// 2. 缓存 storage 到局部变量，避免重复 SLOAD
uint256 x = storedValue;  // 一次读取
for (...) { use(x); }

// 3. 用 ++i 而不是 i++（轻微）
// 4. 短数据类型仅在打包时有意义，单独用反而可能更贵
// 5. 事件比 storage 便宜，历史数据用事件记录
emit DataChanged(value);

// 6. 批量操作合并写入
// 7. 短路求值：便宜的条件放前面
if (cheapCheck() && expensiveCheck()) { ... }
```

## 6. storage 冷热的代价

EIP-2929 后，访问"冷"slot（本次交易首次访问）比"热"slot 贵很多。反复访问同一变量，第二次起更便宜——这也是缓存到局部变量能省 gas 的原因之一。

## 7. 与项目拆解的关联

读永续合约、质押协议时，gas 视角能解释很多设计：

- **为什么用全局累计值**（如 `accRewardPerShare`、`fundingRate`）：避免遍历所有用户/仓位逐个更新，把 O(n) 的写操作降为 O(1)。
- **为什么用事件而非存储历史**：链上只存当前状态，历史靠事件索引到链下。
- **为什么结构体字段顺序有讲究**：为了让热字段打包进同一个 slot。

这正是"数据结构是业务的沉淀"——storage 布局既反映业务，也决定成本上限。

## 8. 自检

- [ ] 能说清 storage / memory / calldata 的区别和成本排序
- [ ] 能解释为什么"`SSTORE` 从 0 写非 0"最贵
- [ ] 能说明 EIP-1559 手续费的构成
- [ ] 能结合"全局累计值"解释它为什么省 gas
