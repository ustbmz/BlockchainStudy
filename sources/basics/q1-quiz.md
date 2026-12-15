# 阶段 1 小测验与小作业：Golang 后端基础

> 后端方向必修。先自己回答，再点开参考答案。

## 测验题

**1. Go 中值类型和引用类型传递时有什么区别？什么时候应该传指针？**

<details><summary>参考答案</summary>

值传递会复制一份数据，函数内修改不影响原变量；传指针传递的是地址，函数内可以修改原变量，也避免复制大对象。需要修改原对象、对象较大、或者表示“可能为空”时常用指针。切片、map、channel 本身包含指向底层数据的引用。

</details>

**2. goroutine 和线程相比有什么特点？**

<details><summary>参考答案</summary>

goroutine 由 Go 运行时调度，初始栈很小，可以轻松创建成千上万个；线程由操作系统调度，开销更大。

</details>

**3. channel 的发送和接收在什么情况下会阻塞？**

<details><summary>参考答案</summary>

无缓冲 channel 的发送要等到有接收方才完成；有缓冲 channel 在缓冲区满时发送阻塞、缓冲区空时接收阻塞。向已关闭的 channel 发送会 panic。

</details>

**4. 多个 goroutine 同时读写同一个变量会有什么问题？怎么解决？**

<details><summary>参考答案</summary>

会发生数据竞争，结果不确定。可以用 `sync.Mutex` 加锁，或者用 channel 在 goroutine 之间传递数据。可以用 `go test -race` 检测数据竞争。

</details>

**5. GORM 中模型结构体和数据库表是什么关系？钩子函数有什么用？**

<details><summary>参考答案</summary>

结构体映射到表，字段映射到列。钩子（如 BeforeCreate、AfterFind）可以在创建、查询等操作前后自动执行逻辑，例如写入前加密密码、自动填充字段。

</details>

**6. Gin 中间件的作用是什么？JWT 鉴权一般放在哪里？**

<details><summary>参考答案</summary>

中间件在请求到达处理函数前后执行公共逻辑，如日志、跨域、鉴权、异常恢复。JWT 鉴权通常做成中间件，校验请求头中的 token，失败直接返回 401。

</details>

## 小作业

完成博客系统大作业：用户注册登录（JWT）、文章增删改查、评论功能，并跑通测试。

## 验收标准

- [ ] 能独立写出包含结构体、接口、goroutine、channel 的 Go 程序
- [ ] 博客系统能启动，注册、登录、发文章、评论流程都能跑通
- [ ] 能解释自己代码里每一层（路由 / 中间件 / 处理函数 / 模型）的职责
- [ ] 测验题至少答对 5 道
