# Go 并发编程：goroutine、channel 与同步

> 学习资料 · Go 后端工程阶段。Go 的并发模型基于 CSP：用 goroutine 做并发，用 channel 传递数据，用同步原语保护共享状态。

## 1. 并发 vs 并行

- **并发（concurrency）**：多个任务在一段时间内交替推进，不一定同时执行。
- **并行（parallelism）**：多个任务真正同时执行，需要多核。

Go 擅长的是并发编程模型，它把"如何调度到多核"交给运行时，开发者关注"任务之间如何协作"。

## 2. goroutine

goroutine 是 Go 的轻量级线程，由 Go 运行时调度，初始栈只有几 KB，可动态增长。

```go
go func() {
    fmt.Println("in goroutine")
}()

// 带参数要注意：循环变量捕获
for i := 0; i < 3; i++ {
    go func(i int) { fmt.Println(i) }(i) // 通过参数传入，避免闭包捕获同一个 i
}
```

- 启动成本极低，可以轻松开成千上万个。
- 主 goroutine 退出，程序就结束，不会等其他 goroutine。
- 通信与同步是 goroutine 之间协作的核心问题。

## 3. channel： goroutine 之间通信

channel 是类型化的管道，遵循 FIFO，天然线程安全。

```go
ch := make(chan int)        // 无缓冲
ch <- 42                    // 发送（阻塞直到有人接收）
v := <-ch                   // 接收

ch2 := make(chan int, 10)   // 带缓冲，容量 10
```

**无缓冲 vs 带缓冲**：

| 类型 | 行为 | 适用场景 |
|---|---|---|
| 无缓冲 | 发送和接收必须同时就绪（同步） | 需要严格同步、交接数据 |
| 带缓冲 | 缓冲未满可发送，未空可接收 | 削峰、解耦生产消费速度 |

```go
// 关闭 channel：接收方用 ok 判断是否结束
close(ch)
v, ok := <-ch // ok=false 表示已关闭且无数据
```

**channel 使用原则**：

- 谁发送谁关闭，不要多方关闭同一个 channel（会 panic）。
- 不要从接收方关闭 channel。
- `select` 配合 `ok` 判断关闭，避免读到零值还当有效数据。

## 4. select：多路复用

```go
select {
case v := <-ch1:
    fmt.Println("from ch1", v)
case ch2 <- x:
    fmt.Println("sent to ch2")
case <-time.After(3 * time.Second):
    fmt.Println("timeout")
default:
    fmt.Println("no case ready") // 非阻塞
}
```

- `select` 随机选择一个就绪的 case。
- 没有 `default` 时，若所有 case 都阻塞，`select` 会一直等待。
- `time.After` 常用于超时控制。

## 5. 同步原语

不是所有场景都适合用 channel，保护共享状态时用 `sync` 包更直接。

```go
var mu sync.Mutex
var count int

func inc() {
    mu.Lock()
    defer mu.Unlock()
    count++
}

// 读写锁：读多写少时提升并发
var rwmu sync.RWMutex
rwmu.RLock()  // 读
rwmu.RUnlock()
rwmu.Lock()   // 写
rwmu.Unlock()

// 等待组：等待一批 goroutine 结束
var wg sync.WaitGroup
wg.Add(n)
for i := 0; i < n; i++ {
    go func() {
        defer wg.Done()
        // ...
    }()
}
wg.Wait()
```

- `Mutex`：互斥锁，同一时刻只有一个 goroutine 能进入临界区。
- `RWMutex`：读写锁，允许多个读者并发，写者独占。
- `WaitGroup`：等待一组任务完成。
- `sync.Once`：保证某操作只执行一次（单例初始化）。
- `atomic`：简单的计数器、标志位用原子操作，比锁更轻量。

## 6. Context：取消与超时

`context` 是 Go 中传递取消信号、超时和请求级元数据的标准方式。

```go
ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
defer cancel()

go func() {
    select {
    case <-ctx.Done():
        fmt.Println("cancelled:", ctx.Err())
    case result := <-workCh:
        fmt.Println(result)
    }
}()
```

- `WithCancel` / `WithTimeout` / `WithDeadline` 生成可取消的 context。
- 约定：函数第一个参数传 `ctx`，且不要存在 struct 里。
- 标准库的网络、数据库调用都支持 context，取消时可自动中断阻塞操作。

## 7. 常见并发模式

### 生产者-消费者

```go
jobs := make(chan int, 100)
results := make(chan int, 100)

// 多个 worker
for w := 0; w < 3; w++ {
    go func() {
        for j := range jobs {
            results <- j * j
        }
    }()
}
```

### fan-out / fan-in

- fan-out：多个 goroutine 从同一个 channel 读任务，并行处理。
- fan-in：多个 goroutine 的结果汇总到一个 channel。

### 退出信号

用 `done` channel 或 `context` 通知 goroutine 退出，避免 goroutine 泄漏。

## 8. 数据竞争与检测

```bash
go run -race main.go    # 开启竞态检测
```

- 数据竞争：两个 goroutine 并发访问同一变量，至少一个在写，且没有同步。
- 有竞争时结果不确定，务必用 `-race` 在测试中发现。
- 保护方式：加锁、用 channel 传递所有权、或用 atomic。

## 9. 工程习惯清单

- goroutine 要想清楚"谁负责退出"，避免泄漏。
- 能用 channel 表达协作就别用共享内存；必须共享时用锁保护。
- 循环里启动 goroutine 时留意变量捕获。
- 长耗时的阻塞操作要支持 context 取消。
- 测试并发代码时开 `-race`。

## 10. 自检

- [ ] 能说清无缓冲与带缓冲 channel 的区别
- [ ] 能解释"不要从接收方关闭 channel"的原因
- [ ] 能用 WaitGroup 等待一批任务，用 Mutex 保护共享计数
- [ ] 能写一个带超时的 context 示例，并解释 `ctx.Done()` 的作用
