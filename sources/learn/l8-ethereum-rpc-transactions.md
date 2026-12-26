# go-ethereum 实战：RPC、账户与交易

> 学习资料 · 链上交互与 DApp 阶段。用 Go 通过 JSON-RPC 与以太坊节点交互，是 DApp 后端的基本功。主线：连接节点 → 查数据 → 构建并签名交易 → 发送。

## 1. go-ethereum 是什么

go-ethereum（geth）是以太坊官方 Go 实现，也提供了一套可复用的 Go 库，让后端程序能：

- 连接节点（HTTP / WebSocket / IPC）
- 查询区块、交易、余额、日志
- 构建、签名、发送交易
- 部署与调用合约

核心包：`ethclient`、`common`、`crypto`、`accounts/abi`、`core/types`。

## 2. 连接节点

```go
client, err := ethclient.Dial("https://sepolia.infura.io/v3/YOUR_KEY")
if err != nil { log.Fatal(err) }
defer client.Close()
```

- HTTP：请求-响应，适合查询。
- WebSocket：支持订阅（`SubscribeFilterLogs`），适合监听事件。
- IPC：本机进程通信，最快最安全，适合本地节点。

## 3. 单位换算

```go
// 1 ETH = 10^18 wei
wei := big.NewInt(1e18)
gwei := new(big.Int).Mul(big.NewInt(5), big.NewInt(1e9)) // 5 gwei
```

永远用 `big.Int` 处理金额，不要用 `float64`——精度丢失在金融场景是致命的。

## 4. 查询链上数据

```go
// 余额
balance, _ := client.BalanceAt(ctx, address, nil) // nil = 最新区块

// 区块
block, _ := client.BlockByNumber(ctx, big.NewInt(18000000))
fmt.Println(block.Number(), block.Time(), len(block.Transactions()))

// 交易
tx, _, _ := client.TransactionByHash(ctx, txHash)
receipt, _ := client.TransactionReceipt(ctx, txHash) // 回执：是否成功、gas 用量、日志
```

**区块 vs 交易回执**：`Transaction` 描述"发了什么"，`Receipt` 描述"结果如何"（status=1 成功、0 失败）。判断交易成功要看回执。

## 5. 账户与私钥

```go
privateKey, _ := crypto.HexToECDSA("your-private-key")
publicKey := privateKey.Public()
address := crypto.PubkeyToAddress(*publicKey.(*ecdsa.PublicKey))
```

- 私钥绝不能进代码库或日志，用环境变量 / KMS / 硬件钱包。
- 地址是公钥的 keccak256 哈希后 20 字节。

## 6. 构建并发送交易

```go
nonce, _ := client.PendingNonceAt(ctx, fromAddress)
gasPrice, _ := client.SuggestGasPrice(ctx)

tx := types.NewTransaction(
    nonce,
    toAddress,
    amount,        // *big.Int, wei
    21000,         // gas limit
    gasPrice,
    nil,           // data
)

chainID, _ := client.ChainID(ctx)
signedTx, _ := types.SignTx(tx, types.NewEIP155Signer(chainID), privateKey)
client.SendTransaction(ctx, signedTx)
```

**关键字段**：

| 字段 | 说明 |
|---|---|
| nonce | 账户发出的交易序号，从 0 递增，防重放 |
| gasLimit | 愿意为这笔交易付的最大 gas |
| gasPrice / maxFeePerGas | EIP-1559 下用 `types.NewTransaction` 的替代 `DynamicFeeTx` |
| to | 接收地址，nil 表示创建合约 |
| value | 转账金额（wei） |
| data | 调用数据（合约调用/部署） |

## 7. EIP-1559 交易

```go
tx := types.NewTx(&types.DynamicFeeTx{
    ChainID:   chainID,
    Nonce:     nonce,
    To:        &toAddress,
    Gas:       21000,
    GasFeeCap: gasFeeCap,  // maxFeePerGas
    GasTipCap: gasTipCap,  // maxPriorityFeePerGas
    Value:     amount,
})
```

- `GasFeeCap` = 愿意付的总上限。
- `GasTipCap` = 给验证者的小费。
- 实际 baseFee 由网络决定，多付部分退还。

## 8. 监听事件

```go
query := ethereum.FilterQuery{
    Addresses: []common.Address{contractAddr},
}
logs := make(chan types.Log)
sub, _ := client.SubscribeFilterLogs(ctx, query, logs)

for {
    select {
    case err := <-sub.Err():
        log.Println(err)
    case vLog := <-logs:
        // 解析日志：vLog.Topics, vLog.Data
    }
}
```

后端常用"事件监听 → 解析 → 入库"的模式，把链上状态同步到数据库供前端查询。要注意**重组（reorg）**：链可能回滚，监听要做确认数与重试。

## 9. 工程注意点

- **nonce 管理**：并发发交易时 nonce 必须唯一且递增，否则交易卡住或覆盖。用队列或本地计数器。
- **失败处理**：交易被 revert 时仍消耗 gas，要检查 receipt.Status。
- **重试策略**：网络抖动时重试要幂等，避免重复转账。
- **上下文超时**：所有调用带 `context.Context`，避免永久阻塞。

## 10. 自检

- [ ] 能说清 nonce、gasLimit、gasPrice 的作用
- [ ] 能解释为什么金额必须用 `big.Int`
- [ ] 能写一段"构建 → 签名 → 发送 → 查回执"的完整流程
- [ ] 能说明 EIP-1559 下 feeCap 与 tipCap 的含义
