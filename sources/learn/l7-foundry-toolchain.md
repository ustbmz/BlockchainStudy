# Hardhat 与 Foundry 开发工具链

> 学习资料 · Solidity 合约开发阶段。工具链解决"编译、测试、部署、调试"四件事。新项目优先 Foundry，老项目可能还在 Hardhat，两套都要能上手。

## 1. 两套工具链对比

| 维度 | Hardhat | Foundry |
|---|---|---|
| 语言 | JavaScript / TypeScript | Solidity（测试也用 Solidity） |
| 测试 | Mocha + Chai | Forge（内置） |
| 速度 | 中等 | 快（Rust 实现） |
| 模糊测试 | 需插件 | 内置 |
| 部署脚本 | JS 脚本 | Solidity 脚本 |
| 生态 | 成熟、插件多 | Growing，开发者体验好 |

**结论**：新项目推荐 Foundry（测试用 Solidity 写、速度快、内置 fuzz）；维护老项目或需要 JS 生态时用 Hardhat。

## 2. Foundry 核心组件

- **Forge**：编译、测试、部署。
- **Cast**：与链交互的命令行瑞士军刀（查余额、发交易、调用合约）。
- **Anvil**：本地以太坊节点，用于开发和测试。
- **Chisel**：Solidity REPL。

## 3. 项目结构与配置

```
my-project/
  foundry.toml          配置
  src/                  合约源码
  test/                 测试（.t.sol）
  script/               部署脚本
  lib/                  依赖（git submodule）
```

```toml
[profile.default]
src = "src"
out = "out"
libs = ["lib"]
solc_version = "0.8.20"
```

## 4. 依赖管理

```bash
forge install OpenZeppelin/openzeppelin-contracts
forge remappings > remappings.txt
```

Foundry 用 git submodule 管理依赖，remappings 把 import 路径映射到 lib 目录。

## 5. 写测试

```solidity
// test/Counter.t.sol
pragma solidity ^0.8.20;
import "forge-std/Test.sol";
import "../src/Counter.sol";

contract CounterTest is Test {
    Counter counter;

    function setUp() public {
        counter = new Counter();
    }

    function testIncrement() public {
        counter.inc();
        assertEq(counter.number(), 1);
    }

    function testRevertWhenUnauthorized() public {
        vm.prank(address(0xdead));
        vm.expectRevert("not owner");
        counter.restricted();
    }
}
```

`forge-std` 提供作弊码（cheatcodes）：

| 作弊码 | 作用 |
|---|---|
| `vm.prank(addr)` | 下一次调用伪装成 addr |
| `vm.expectRevert()` | 断言下一次调用 revert |
| `vm.warp(ts)` | 修改区块时间戳 |
| `vm.roll(n)` | 修改区块高度 |
| `vm.deal(addr, amt)` | 给地址发 ETH |
| `vm.expectEmit()` | 断言事件 |

## 6. 模糊测试与不变量

```solidity
// Fuzz：参数随机取值
function testFuzz_SetNumber(uint256 x) public {
    counter.set(x);
    assertEq(counter.number(), x);
}

// 不变量：任意操作后都成立的性质
function invariant_balanceMatches() public {
    assertEq(address(vault).balance, vault.totalDeposits());
}
```

- **Fuzz 测试**：自动用大量随机输入跑同一测试，发现边界问题。
- **不变量测试**：定义系统永远应满足的性质，Foundry 反复随机操作验证。这是发现深层 bug 的利器。

## 7. 覆盖率

```bash
forge coverage
```

生成分支覆盖率报告，找出未测到的逻辑。关键合约（资金相关）应追求高覆盖率，尤其是异常分支（清算、暂停、提现不足）。

## 8. 部署脚本

```solidity
// script/Deploy.s.sol
contract DeployScript is Script {
    function run() external {
        vm.startBroadcast();
        Counter c = new Counter();
        vm.stopBroadcast();
    }
}
```

```bash
forge script script/Deploy.s.sol --rpc-url $RPC --private-key $PK --broadcast
```

- `--rpc-url` 指向目标网络（主网 / 测试网 / Anvil）。
- 私钥用环境变量，绝不硬编码进仓库。
- 部署前先 `--broadcast` 之前的 dry-run 验证。

## 9. 从 Hardhat 迁移到 Foundry 的要点

- 依赖：hardhat 的 node_modules → forge 的 lib + remappings。
- 配置：hardhat.config.js → foundry.toml。
- 测试：JS 测试改写为 Solidity 测试（或用 `forge-std` 重写断言）。
- 部署：JS 脚本 → Solidity 脚本。
- 编译版本、优化器设置要对齐，否则字节码不同。

## 10. 自检

- [ ] 能说清 Foundry 与 Hardhat 的取舍，以及各自适用场景
- [ ] 能用 `vm.prank` / `vm.expectRevert` 写权限测试
- [ ] 能解释 fuzz 测试与不变量测试的区别
- [ ] 能写一个带 `startBroadcast` 的部署脚本，并说明私钥如何安全管理
