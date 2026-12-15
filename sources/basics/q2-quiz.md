# 阶段 2 小测验与小作业：Solidity 智能合约基础

> 先自己回答，再点开参考答案。

## 测验题

**1. storage、memory、calldata 有什么区别？**

<details><summary>参考答案</summary>

storage 是链上永久存储，修改会写入状态，Gas 最贵；memory 是函数执行期间的临时内存，函数结束后消失；calldata 是外部调用传入的只读数据区，不能修改，通常比 memory 省 Gas。

</details>

**2. view 和 pure 函数有什么区别？**

<details><summary>参考答案</summary>

view 函数只读取链上状态，不修改；pure 函数既不读取也不修改链上状态。外部直接调用它们不需要发交易、不花 Gas（在节点上本地执行）。

</details>

**3. require、revert、自定义错误分别适合什么场景？**

<details><summary>参考答案</summary>

require(条件, 原因) 用于检查条件，不满足就回滚；revert 用于在复杂分支中主动回滚；自定义错误（error + revert Xxx()）比字符串原因更省 Gas，Solidity 0.8.4 起支持，还能携带参数。

</details>

**4. 什么是重入攻击？如何防范？**

<details><summary>参考答案</summary>

合约在更新自身状态之前向外部地址转账或调用，外部合约在回调中再次调用原函数，导致重复执行（例如重复提款）。防范：遵循“检查-生效-交互”（CEI）顺序，先更新状态再转账；使用重入锁，如 OpenZeppelin 的 ReentrancyGuard。

</details>

**5. 事件（event）有什么用？**

<details><summary>参考答案</summary>

事件写入交易日志，成本比存储低，合约本身读不到日志；前端和后端通过监听事件来获知链上发生了什么，例如转账、下单、清算。indexed 参数可以作为过滤条件。

</details>

**6. delegatecall 有什么特点？代理升级为什么用它？**

<details><summary>参考答案</summary>

delegatecall 在调用方的上下文中执行目标合约的代码：使用调用方的存储、msg.sender 和 msg.value。代理合约把调用 delegatecall 到逻辑合约，升级时只需更换逻辑合约地址，数据和地址保持不变。要注意代理和逻辑合约的存储布局必须一致。

</details>

## 小作业

1. 独立完成求助水池合约：任何人可以捐赠 ETH，记录每个地址的累计捐赠，只有所有者能提取。
2. 用 Foundry 为它写至少 3 个测试：捐赠后记录正确、非所有者提取失败、所有者提取后余额为 0。

## 验收标准

- [ ] 能解释 storage / memory / calldata、view / pure、事件、修饰符
- [ ] 求助水池合约能在 Remix 或 Foundry 中编译通过，测试全部通过
- [ ] 能说出至少 3 类常见合约漏洞及防范方法
- [ ] 测验题至少答对 5 道
