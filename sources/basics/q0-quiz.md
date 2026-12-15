# 阶段 0 小测验：区块链基础

> 先自己回答，再点开参考答案。答错的题回到对应课程重读一遍。

## 测验题

**1. 区块链为什么难以篡改？**

<details><summary>参考答案</summary>

每个区块头都保存了父区块的哈希。修改历史区块会改变它的哈希，后面区块记录的父哈希就对不上；要让篡改被接受，还要重做之后所有区块并获得网络认可。

</details>

**2. 要证明 4096 笔交易中的某一笔在区块里，Merkle 证明大约需要多少个哈希？**

<details><summary>参考答案</summary>

log₂(4096) = 12 个左右。

</details>

**3. 以太坊地址是怎么从公钥得到的？**

<details><summary>参考答案</summary>

对公钥做 Keccak-256 哈希，取最后 20 字节，加上 0x 前缀。

</details>

**4. 钱包 App 里保存的是币还是私钥？**

<details><summary>参考答案</summary>

私钥（或助记词）。资产记录在链上的地址名下。

</details>

**5. 比特币 UTXO 模型中，交易手续费怎么计算？**

<details><summary>参考答案</summary>

手续费 = 所有输入金额之和 − 所有输出金额之和。

</details>

**6. 以太坊在哪一年从 PoW 转为 PoS？验证者激活需要质押多少 ETH？**

<details><summary>参考答案</summary>

2022 年 9 月（The Merge）；32 ETH。

</details>

**7. 51% 攻击能不能伪造签名，转走别人地址里的资产？**

<details><summary>参考答案</summary>

不能。它主要能做的是双花攻击者自己的交易，以及审查交易。

</details>

**8. 一笔普通 ETH 转账消耗多少 Gas？EIP-1559 的 Base Fee 去了哪里？**

<details><summary>参考答案</summary>

21,000 Gas；Base Fee 被销毁。

</details>

**9. 如果同一个账户 nonce = 3 的交易一直没上链，nonce = 4 的交易会怎样？**

<details><summary>参考答案</summary>

会一直等待，直到 nonce = 3 的交易被执行。

</details>

**10. Sepolia 测试网的 chainId 是多少？**

<details><summary>参考答案</summary>

11155111。

</details>

## 小作业

1. 在 Sepolia 上发出一笔交易，把交易哈希记录下来。
2. 在 https://sepolia.etherscan.io 打开这笔交易，用自己的话解释 Status、Block、From、To、Value、Transaction Fee、Nonce、Input Data 的含义。
3. 画一张图：从“钱包签名”到“交易获得多个确认”的全过程。

## 验收标准

- [ ] 10 道测验题至少答对 8 道
- [ ] 能不看资料讲清楚：区块如何成链、哈希的作用、私钥和地址的关系、Gas 和 nonce 的作用
- [ ] 完成了 Sepolia 交易，并能在区块浏览器中解释主要字段
- [ ] 在原理动画中看过哈希雪崩、Merkle 汇聚、共识收敛和 51% 攻击
