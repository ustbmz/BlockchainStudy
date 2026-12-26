# ABI 与合约绑定：Go 调用智能合约

> 学习资料 · 链上交互与 DApp 阶段。ABI 是合约与外部世界交互的"接口说明书"。理解 ABI 编码，就能用 Go 部署合约、调用读写方法、解析事件。

## 1. ABI 是什么

ABI（Application Binary Interface）是合约函数与事件的 JSON 描述，定义了：

- 函数签名（名字、参数类型、返回值）
- 事件定义
- 如何把高级类型编码成字节码（selector + 参数）

编译器（solc / forge）编译合约时会输出 ABI。Go 侧靠它知道"怎么构造调用数据、怎么解析返回值"。

## 2. 函数选择器

调用数据时，前 4 字节是**函数选择器**：

```
selector = keccak256("transfer(address,uint256)") 的前 4 字节
```

后面是参数按 ABI 规则编码（每个静态类型 32 字节对齐）。`transfer(addr, 100)` 的 calldata 就是 `selector + padded(addr) + padded(100)`。

## 3. 用 abigen 生成 Go 绑定

```bash
abigen --abi Counter.abi --bin Counter.bin --pkg counter --out Counter.go
```

生成的绑定包含：

- `DeployCounter(auth, client)`：部署合约
- `NewCounter(address, client)`：实例化已部署合约
- 每个函数对应的方法（读 / 写）
- 事件解析辅助

## 4. 部署合约

```go
auth, _ := bind.NewKeyedTransactorWithChainID(privateKey, chainID)
address, tx, instance, err := counter.DeployCounter(auth, client)
// 等待回执确认部署成功
receipt, _ := bind.WaitMined(ctx, client, tx)
```

- `auth` 携带签名者、nonce、gas 设置。
- 部署本质是一笔 `to=nil`、`data=字节码+构造参数` 的交易。

## 5. 调用读方法（Call）

```go
opts := &bind.CallOpts{Context: ctx}
num, err := instance.Number(opts)
```

- 读方法不发起交易，不消耗 gas，直接调节点 `eth_call`。
- 结果即时返回，不改变链上状态。

## 6. 调用写方法（Transact）

```go
auth, _ := bind.NewKeyedTransactorWithChainID(privateKey, chainID)
tx, err := instance.SetNumber(auth, big.NewInt(42))
receipt, _ := bind.WaitMined(ctx, client, tx)
if receipt.Status == 0 { /* revert 了 */ }
```

- 写方法发起交易，需签名、付 gas、等待打包。
- **必须检查回执的 Status**，revert 时交易仍上链但状态没变。

## 7. 解析事件日志

```go
// 生成绑定里通常有 ParseXxx
events, _ := instance.ParseValueChanged(vLog)
for _, e := range events {
    fmt.Println(e.OldValue, e.NewValue, e.Raw.BlockNumber)
}
```

- 事件存在日志的 `Topics`（索引参数）和 `Data`（非索引参数）里。
- 后端监听事件 → 解析 → 入库，是链上数据同步的标准套路。

## 8. 类型映射

| Solidity | Go（abigen） |
|---|---|
| `uint256` | `*big.Int` |
| `uint8` / `bool` | `uint8` / `bool` |
| `address` | `common.Address` |
| `bytes32` | `[32]byte` |
| `bytes` / `string` | `[]byte` / `string` |
| 数组 | `[]T` |
| struct | 对应的 Go struct |

金额相关的 `uint256` 一律 `*big.Int`，别转 `int64`。

## 9. 不用 abigen 的轻量做法

也可以手工用 `accounts/abi` 打包/解包：

```go
parsed, _ := abi.JSON(strings.NewReader(abiJSON))
data, _ := parsed.Pack("transfer", to, amount)
out, _ := parsed.Unpack("balanceOf", resultBytes)
```

适合动态调用（运行时才知道合约 ABI 的场景）。

## 10. 自检

- [ ] 能解释函数选择器的来源与 calldata 结构
- [ ] 能说清读方法（Call）和写方法（Transact）的区别
- [ ] 能写一段"部署 → 等待回执 → 调用"的完整流程
- [ ] 能解释为什么写方法必须检查回执 Status
