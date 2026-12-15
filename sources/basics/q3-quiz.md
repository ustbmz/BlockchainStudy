# 阶段 3 小测验与小作业：后端实战 Go-Ethereum

> 先自己回答，再点开参考答案。

## 测验题

**1. DApp 后端通常通过什么方式和以太坊节点交互？**

<details><summary>参考答案</summary>

通过 JSON-RPC。go-ethereum 提供了 `ethclient` 封装常用 RPC 方法，也可以直接发送原始 JSON-RPC 请求。节点可以由自己运行，也可以使用 RPC 服务商。

</details>

**2. 查询最新区块高度用哪个方法？按高度查询区块能拿到哪些信息？**

<details><summary>参考答案</summary>

`eth_blockNumber`（ethclient 中是 `BlockNumber`）。按高度查询可以得到区块哈希、父哈希、时间戳、Gas 使用量、交易列表或交易数量等。

</details>

**3. 发送一笔 ETH 转账，后端需要做哪些步骤？**

<details><summary>参考答案</summary>

获取发送方 nonce → 获取建议的 Gas 价格（或 EIP-1559 费用）→ 估算 Gas 上限 → 构造交易 → 用私钥和 chainId 对应的签名器签名 → 广播交易 → 得到交易哈希 → 等待交易收据确认执行结果。

</details>

**4. ABI 是什么？为什么调用合约需要它？**

<details><summary>参考答案</summary>

ABI（应用二进制接口）描述合约的函数、参数类型、事件等。调用合约时，要把函数选择器（函数签名 Keccak-256 哈希的前 4 字节）和按 ABI 编码的参数放进交易的 data；读取返回值或解析事件日志时，也要按 ABI 解码。

</details>

**5. 为什么后端不能把私钥硬编码在代码里或提交到 Git 仓库？应该怎么做？**

<details><summary>参考答案</summary>

泄露私钥意味着资产和权限全部丢失。应该使用环境变量、密钥管理服务或加密的 keystore 文件，并把相关配置加入 .gitignore。

</details>

## 小作业

写一个 Go 小工具：连接 Sepolia，输入交易哈希，输出这笔交易的 From、To、Value、Nonce、状态和所在区块；再查询该交易所在区块的交易数量。

## 验收标准

- [ ] 能用 Go 连接节点并查询区块和交易
- [ ] 能用 Go 构造、签名并发送一笔测试网交易
- [ ] 能完成 Counter 合约的部署、写入和读取
- [ ] 测验题至少答对 4 道
