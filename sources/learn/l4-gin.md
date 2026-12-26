# Gin Web 框架与 REST API 工程实践

> 学习资料 · Go 后端工程阶段。Gin 是 Go 主流的 HTTP Web 框架，基于 `net/http`，以高性能路由和中间件机制著称。这里讲清"请求如何流转"这条主线。

## 1. 一个最小服务

```go
func main() {
    r := gin.Default() // 自带 Logger 与 Recovery 中间件

    r.GET("/ping", func(c *gin.Context) {
        c.JSON(200, gin.H{"message": "pong"})
    })

    r.Run(":8080")
}
```

- `gin.Context` 是请求上下文，封装了请求、响应、参数、状态传递等。
- `gin.H` 是 `map[string]interface{}` 的简写，方便构造 JSON。

## 2. 路由

```go
r.GET("/users/:id", getUser)        // 路径参数
r.POST("/users", createUser)
r.GET("/files/*filepath", serveFile) // 通配符

// 路由分组：按前缀 + 中间件组织
api := r.Group("/api/v1")
{
    api.GET("/users", listUsers)
    api.POST("/users", createUser)
}
```

- 路由按 HTTP 方法 + 路径匹配，支持参数（`:id`）和通配（`*path`）。
- 分组是组织大型 API 的核心手段，可批量挂载中间件。

## 3. 获取请求参数

```go
// 路径参数
id := c.Param("id")

// Query 参数：/search?q=go&page=1
q := c.Query("q")           // 不存在返回 ""
page, ok := c.GetQuery("page") // 带存在判断

// 表单
name := c.PostForm("name")

// JSON 绑定（最常用）
var req CreateUserReq
if err := c.ShouldBindJSON(&req); err != nil {
    c.JSON(400, gin.H{"error": err.Error()})
    return
}
```

**绑定 + 校验**：结构体标签同时承担反序列化与校验：

```go
type CreateUserReq struct {
    Name string `json:"name" binding:"required"`
    Age  int    `json:"age" binding:"gte=0,lte=150"`
}
```

## 4. 返回响应

```go
c.JSON(200, data)                          // JSON
c.String(200, "hello")                     // 文本
c.HTML(200, "index.tmpl", data)            // 模板
c.File("./report.pdf")                     // 文件
c.Redirect(302, "/login")                  // 跳转

// 统一响应结构（工程实践）
c.JSON(200, gin.H{"code": 0, "data": data, "msg": "ok"})
```

工程上建议统一响应包装（code/data/msg），前端好处理；错误也走同一结构，避免格式不一致。

## 5. 中间件

中间件是 Gin 的核心机制：在请求处理前后插入逻辑，形成**责任链**。

```go
func AuthMiddleware() gin.HandlerFunc {
    return func(c *gin.Context) {
        token := c.GetHeader("Authorization")
        if token == "" {
            c.AbortWithStatusJSON(401, gin.H{"error": "unauthorized"})
            return
        }
        c.Set("userID", 123) // 向下游传递数据
        c.Next()             // 继续执行后续处理
    }
}

r.Use(AuthMiddleware())
```

关键方法：

| 方法 | 作用 |
|---|---|
| `c.Next()` | 调用链的下一个 handler |
| `c.Abort()` | 中止后续 handler |
| `c.Set` / `c.Get` | 在 handler 间传递数据 |
| `ShouldBind` | 请求绑定 |

执行顺序：`Use` 注册的中间件按注册顺序执行，`c.Next()` 之前的逻辑是"前置"，之后的是"后置"（类似环绕通知）。

**典型中间件**：日志、鉴权、CORS、限流、Recovery（panic 恢复）。

## 6. JWT 鉴权流程

```
登录 → 服务端签发 token → 客户端保存
后续请求带 Authorization: Bearer <token>
→ 中间件解析校验 token → 取出 userID → 放行
```

```go
// 签发
token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
    "userID": user.ID,
    "exp":    time.Now().Add(24 * time.Hour).Unix(),
})
tokenString, _ := token.SignedString([]byte(secret))

// 校验（在中间件里）
claims := jwt.MapClaims{}
_, err := jwt.ParseWithClaims(tokenStr, claims, func(t *jwt.Token) (interface{}, error) {
    return []byte(secret), nil
})
```

**安全要点**：密钥不要硬编码；token 设置过期时间；敏感操作二次校验；密码用 bcrypt 哈希存储，不要明文。

## 7. 项目分层

一个可维护的 Gin 项目通常分层：

```
cmd/server/main.go      入口
internal/
  handler/              请求处理、参数校验
  service/              业务逻辑
  model/                数据模型与数据库操作
  middleware/           中间件
pkg/                    可复用工具
```

- handler 只做"接参 → 调 service → 返回结果"，不写业务。
- service 承载业务规则，与 HTTP 解耦，便于测试。
- model 负责数据访问。

## 8. 优雅关闭

```go
srv := &http.Server{Addr: ":8080", Handler: r}
go srv.ListenAndServe()

// 收到 SIGTERM 后
ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
defer cancel()
srv.Shutdown(ctx) // 等待正在处理的请求完成
```

生产环境必须处理优雅关闭，避免发布时切断在途请求。

## 9. 工程习惯清单

- 路由分组 + 中间件组织 API，避免 main 里堆满路由。
- 统一响应格式与错误处理。
- 参数绑定一律用 `ShouldBindJSON` + 校验标签，不手写解析。
- 业务逻辑放 service，handler 保持薄。
- 支付、下单等接口要做幂等（结合唯一键 / 请求号）。

## 10. 自检

- [ ] 能解释中间件责任链里 `c.Next()` 与 `c.Abort()` 的作用
- [ ] 能用路由分组 + JWT 中间件保护一组 API
- [ ] 能说清 handler / service / model 三层的职责边界
- [ ] 能写一个带参数校验的 JSON 绑定示例
