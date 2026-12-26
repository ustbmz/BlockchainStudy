# DApp 前端：Ethers.js 与 MetaMask

> 学习资料 · 链上交互与 DApp 阶段。DApp 前端把"合约 + 钱包 + 页面"串起来。主线：连接钱包 → 读合约 → 发交易 → 监听事件。

## 1. DApp 的三层结构

```
智能合约（链上，真正的数据和逻辑）
   ↕ RPC
后端（可选：索引、API、缓存）
   ↕ HTTP
前端页面（Ethers.js + MetaMask）
```

- 合约是真相来源，前端只是交互界面。
- MetaMask 管理私钥并签名，前端不碰私钥。
- 后端负责把链上事件索引成可快速查询的数据（如交易历史列表）。

## 2. Ethers.js 核心对象

```js
import { BrowserProvider, Contract } from "ethers";

// 1. 连接钱包（MetaMask 注入 window.ethereum）
const provider = new BrowserProvider(window.ethereum);

// 2. 请求账户授权
const signer = await provider.getSigner();
const address = await signer.getAddress();

// 3. 实例化合约
const contract = new Contract(contractAddress, abi, signer);
```

- **Provider**：只读连接，查询链上数据。
- **Signer**：带签名能力的账户，用于发交易。
- **Contract**：合约实例的封装，方法对应合约函数。

## 3. 连接钱包

```js
async function connect() {
  if (!window.ethereum) return alert("请安装 MetaMask");
  await window.ethereum.request({ method: "eth_requestAccounts" });
  const provider = new BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();
  return await signer.getAddress();
}
```

- `eth_requestAccounts` 触发 MetaMask 授权弹窗。
- 监听账户/网络切换：

```js
window.ethereum.on("accountsChanged", (accounts) => { /* 更新 UI */ });
window.ethereum.on("chainChanged", () => window.location.reload());
```

## 4. 读合约（免费）

```js
const value = await contract.number();   // 读方法直接调用
const balance = await provider.getBalance(address);
```

读操作不发交易、不花 gas、不需要用户签名。

## 5. 写合约（发交易）

```js
const tx = await contract.setNumber(42);   // 返回交易对象
await tx.wait();                            // 等待打包确认
```

- 调用写方法会弹 MetaMask 让用户确认并支付 gas。
- `tx.wait()` 等待回执；要检查 `receipt.status === 1` 判断是否成功。
- 用户可能拒绝交易或 gas 不足，要 try/catch 处理。

## 6. 切换/添加网络

```js
await window.ethereum.request({
  method: "wallet_switchEthereumChain",
  params: [{ chainId: "0xaa36a7" }], // Sepolia
});
```

如果网络未添加，用 `wallet_addEthereumChain` 添加 RPC 信息。

## 7. 监听事件

```js
contract.on("ValueChanged", (oldV, newV, event) => {
  console.log("新值:", newV.toString(), "区块:", event.blockNumber);
  refreshUI();
});
```

事件监听让页面实时反映链上变化。注意组件卸载时 `contract.off()` 清理监听，避免内存泄漏。

## 8. 大数处理

```js
import { formatEther, parseEther } from "ethers";

const eth = formatEther(weiBigInt);       // wei → ETH 字符串
const wei = parseEther("0.1");            // ETH → wei（bigint）
```

链上金额是 bigint，展示时转成人类可读单位，输入框提交时转回 wei。不要用 `Number()` 处理大金额，会丢精度。

## 9. 错误处理与体验

- 用户拒绝签名：错误码 4001，给出友好提示。
- 交易 pending 时显示 loading，避免重复点击。
- 交易失败（revert）时把错误信息展示出来。
- 区分"读失败"和"写失败"，前者多为网络问题，后者可能是合约逻辑。

## 10. 完整链路自检

走一遍"部署到 Sepolia → 页面连接 MetaMask → 读合约 → 写交易 → 监听事件"：

- [ ] 能说清 Provider / Signer / Contract 三者关系
- [ ] 能解释读方法和写方法的区别（gas、签名、确认）
- [ ] 能处理账户切换、网络切换、用户拒绝
- [ ] 能正确用 `formatEther` / `parseEther` 处理金额
