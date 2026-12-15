# DApp 全链路实战：合约 + 钱包 + 前端页面

> 目标：把一个合约部署到 Sepolia，再用一个网页通过 MetaMask 连接钱包、读取合约、发送交易、监听事件，跑通一条完整的 DApp 链路。

## 1. 一条 DApp 链路长什么样

```mermaid
graph LR
  U[用户] --> W[MetaMask 钱包]
  W --> F[前端页面<br/>Ethers.js]
  F -- 读取 call --> C[智能合约<br/>Sepolia]
  F -- 写入交易 需签名 --> W
  W -- 广播 --> C
  C -- 事件日志 --> F
```

- **读取（call）**：不改变链上状态，不需要签名，不花 Gas。例如查询捐赠总额。
- **写入（交易）**：改变链上状态，需要用户在钱包里签名确认，要花 Gas。例如捐赠。
- **事件**：合约执行时发出的日志，前端可以监听，实时更新页面。

## 2. 准备合约

使用阶段 2 的求助水池合约（或下面这个简化版）：

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract Donation {
    address public owner;
    uint256 public totalDonations;
    mapping(address => uint256) public donations;

    event Donated(address indexed donor, uint256 amount);
    event Withdrawn(address indexed to, uint256 amount);

    constructor() {
        owner = msg.sender;
    }

    function donate() external payable {
        require(msg.value > 0, "zero donation");
        donations[msg.sender] += msg.value;
        totalDonations += msg.value;
        emit Donated(msg.sender, msg.value);
    }

    function withdraw() external {
        require(msg.sender == owner, "not owner");
        uint256 amount = address(this).balance;
        (bool ok, ) = payable(owner).call{value: amount}("");
        require(ok, "withdraw failed");
        emit Withdrawn(owner, amount);
    }

    function getDonation(address donor) external view returns (uint256) {
        return donations[donor];
    }
}
```

## 3. 部署到 Sepolia（Foundry）

1. 安装 Foundry：参考 https://getfoundry.sh
2. 创建项目并编译：

```bash
forge init donation-dapp
cd donation-dapp
# 把合约保存为 src/Donation.sol
forge build
```

3. 准备一个**只用于测试网**的私钥，以及一个 Sepolia RPC 地址。不要使用存有真实资产的账户。
4. 部署：

```bash
forge create src/Donation.sol:Donation \
  --rpc-url "$SEPOLIA_RPC_URL" \
  --private-key "$TEST_PRIVATE_KEY" \
  --broadcast
```

5. 记下输出的合约地址 `Deployed to:`，到 https://sepolia.etherscan.io 搜索这个地址，确认合约已经部署。
6. （可选）在区块浏览器上验证合约源码，之后就可以直接在网页上读写合约。

> 私钥和 RPC 地址建议放在环境变量或 `.env` 文件中，并把 `.env` 加入 `.gitignore`。

## 4. 前端页面

新建一个 `index.html`，通过 CDN 引入 Ethers.js v6：

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <title>Donation DApp</title>
  <script src="https://cdn.jsdelivr.net/npm/ethers@6/dist/ethers.umd.min.js"></script>
</head>
<body>
  <button id="connect">连接钱包</button>
  <p id="account">未连接</p>
  <button id="read">读取捐赠总额</button>
  <p id="total"></p>
  <input id="amount" placeholder="捐赠金额（ETH）" value="0.001">
  <button id="donate">捐赠</button>
  <ul id="events"></ul>

  <script>
    const CONTRACT = "0x你的合约地址";
    const ABI = [
      "function totalDonations() view returns (uint256)",
      "function getDonation(address) view returns (uint256)",
      "function donate() payable",
      "event Donated(address indexed donor, uint256 amount)"
    ];
    const SEPOLIA_CHAIN_ID = 11155111n;
    let signer, contract;

    document.getElementById("connect").onclick = async () => {
      if (!window.ethereum) return alert("请先安装 MetaMask");
      const provider = new ethers.BrowserProvider(window.ethereum);
      await provider.send("eth_requestAccounts", []);
      const network = await provider.getNetwork();
      if (network.chainId !== SEPOLIA_CHAIN_ID) {
        await window.ethereum.request({
          method: "wallet_switchEthereumChain",
          params: [{ chainId: "0xaa36a7" }] // 11155111 的十六进制
        });
      }
      signer = await provider.getSigner();
      contract = new ethers.Contract(CONTRACT, ABI, signer);
      document.getElementById("account").textContent = await signer.getAddress();

      // 监听事件：之后每次有人捐赠都会触发
      contract.on("Donated", (donor, amount) => {
        const li = document.createElement("li");
        li.textContent = donor + " 捐赠了 " + ethers.formatEther(amount) + " ETH";
        document.getElementById("events").appendChild(li);
      });
    };

    document.getElementById("read").onclick = async () => {
      const total = await contract.totalDonations();
      document.getElementById("total").textContent = "捐赠总额：" + ethers.formatEther(total) + " ETH";
    };

    document.getElementById("donate").onclick = async () => {
      const value = ethers.parseEther(document.getElementById("amount").value);
      const tx = await contract.donate({ value });
      document.getElementById("total").textContent = "交易已发送：" + tx.hash;
      const receipt = await tx.wait(); // 等待被打包
      document.getElementById("total").textContent = "捐赠成功，区块 " + receipt.blockNumber;
    };
  </script>
</body>
</html>
```

本地起一个静态服务再打开页面（直接双击打开时，部分浏览器对钱包注入有限制）：

```bash
python3 -m http.server 8080
# 浏览器打开 http://localhost:8080
```

## 5. 理解 ABI：页面是怎么“调用函数”的

前端并不是按名字直接调用链上函数。它会：

1. 根据函数签名（如 `donate()`）计算 Keccak-256 哈希，取前 4 字节作为**函数选择器**；
2. 按 ABI 把参数编码，拼接在选择器后面，放进交易的 data；
3. 读取时用 `eth_call`，写入时发起交易；
4. 把返回值和事件日志按 ABI 解码。

Ethers.js 帮你完成了这些编码和解码，但理解这个过程对排查问题非常重要。

## 6. 常见问题

| 现象 | 原因与处理 |
|---|---|
| `window.ethereum` 不存在 | 没装 MetaMask，或页面不是通过 http 打开 |
| 调用报错 network 不对 | 钱包没切到 Sepolia |
| 交易失败 insufficient funds | 账户里的测试 ETH 不够支付金额加 Gas |
| 读取结果不对 | 合约地址或 ABI 写错 |
| 事件监听不到 | 合约地址错误，或 RPC 不支持事件订阅；可以改用 `contract.queryFilter` 查询历史事件 |

## 7. 验收标准

- [ ] 合约已部署到 Sepolia，并能在区块浏览器中找到
- [ ] 页面能连接 MetaMask，显示当前地址，并确保在 Sepolia 网络
- [ ] 点击“读取”能显示捐赠总额
- [ ] 点击“捐赠”能弹出钱包确认，交易成功后页面显示成功
- [ ] 页面能显示监听到的 `Donated` 事件
- [ ] 能解释读取和写入的区别，以及 ABI 在其中的作用
