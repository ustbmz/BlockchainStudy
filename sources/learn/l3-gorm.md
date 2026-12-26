# GORM 数据库开发：从 SQL 到 ORM

> 学习资料 · Go 后端工程阶段。GORM 是 Go 生态主流的 ORM 库，把结构体映射成表、把方法调用翻译成 SQL。理解"映射"和"链式调用"两条主线，就能覆盖日常大部分用法。

## 1. ORM 解决什么问题

直接写 SQL 的问题：拼接字符串易出错、有注入风险、表和结构体的字段对应关系散落在代码里。ORM 把这张关系收敛到**模型定义**一处：

- 结构体 → 表
- 字段 → 列
- 结构体实例 → 一行记录

代价是要理解它的默认约定（命名转换、主键、时间戳），以及警惕"隐式 SQL"带来的性能问题。

## 2. 连接数据库

```go
import (
    "gorm.io/driver/mysql"
    "gorm.io/gorm"
)

dsn := "user:pass@tcp(127.0.0.1:3306)/dbname?charset=utf8mb4&parseTime=True&loc=Local"
db, err := gorm.Open(mysql.Open(dsn), &gorm.Config{})
if err != nil {
    panic(err)
}
```

- `parseTime=True` 让时间列映射为 `time.Time`。
- 生产环境用连接池配置（`sql.DB` 的 `SetMaxOpenConns` 等）。

## 3. 定义模型

```go
type User struct {
    ID        uint      `gorm:"primaryKey"`
    Name      string    `gorm:"size:64;not null"`
    Age       int
    CreatedAt time.Time
    UpdatedAt time.Time
    DeletedAt gorm.DeletedAt `gorm:"index"` // 软删除
}
```

**GORM 约定**：

- 主键默认是名为 `ID` 的字段。
- 表名是结构体名的**蛇形复数**（`User` → `users`），可用 `TableName()` 方法覆盖。
- 列名是字段名的蛇形形式（`CreatedAt` → `created_at`）。
- 有 `CreatedAt` / `UpdatedAt` 字段时自动维护时间。

## 4. 自动迁移

```go
db.AutoMigrate(&User{})
```

根据结构体创建或更新表结构。**注意**：生产环境慎用，它不会删除不再使用的列，复杂变更应手写迁移 SQL 并纳入版本管理。

## 5. CRUD

```go
// 创建
user := User{Name: "mew", Age: 18}
db.Create(&user)          // user.ID 会被回填

// 查询：单条
var u User
db.First(&u, 1)            // 按主键
db.Where("name = ?", "mew").First(&u)

// 查询：多条
var users []User
db.Where("age > ?", 18).Find(&users)

// 更新
db.Model(&u).Update("age", 20)
db.Model(&u).Updates(User{Age: 20, Name: "mew2"})

// 删除
db.Delete(&u)              // 有 DeletedAt 则为软删除
db.Unscoped().Delete(&u)   // 物理删除
```

**要点**：所有 `Where` 条件都用占位符 `?` 传参，不要字符串拼接，避免 SQL 注入。

## 6. 链式查询与条件

```go
db.Where("age > ?", 18).
   Order("age desc").
   Limit(10).
   Offset(0).
   Find(&users)
```

常用条件方法：

| 方法 | 作用 |
|---|---|
| `Where` | 条件 |
| `Select` | 指定列 |
| `Order` | 排序 |
| `Limit` / `Offset` | 分页 |
| `Group` / `Having` | 分组聚合 |
| `Preload` | 预加载关联 |

## 7. 关联关系

```go
type User struct {
    ID      uint
    Orders  []Order `gorm:"foreignKey:UserID"`
}

type Order struct {
    ID     uint
    UserID uint
    Amount float64
}

// 预加载，避免 N+1 查询
db.Preload("Orders").Find(&users)
```

- **N+1 查询**：查 N 条记录后，每条再单独查关联，产生 N 次额外 SQL。用 `Preload` 或 `Joins` 一次性加载。
- belongs to / has one / has many / many2many 是四种常见关系，用结构体字段 + 标签表达。

## 8. 事务

```go
err := db.Transaction(func(tx *gorm.DB) error {
    if err := tx.Create(&user).Error; err != nil {
        return err // 返回错误自动回滚
    }
    if err := tx.Create(&order).Error; err != nil {
        return err
    }
    return nil // 提交
})
```

- 事务内所有操作用同一个 `tx`，不要混用 `db`。
- 返回非 nil 错误回滚，返回 nil 提交。
- 涉及多表一致性（如下单扣款）必须用事务。

## 9. Hooks 钩子

GORM 允许在模型生命周期插入回调：

```go
func (u *User) BeforeCreate(tx *gorm.DB) error {
    // 创建前：如生成 ID、加密密码
    return nil
}
```

常用钩子：`BeforeCreate` / `AfterCreate`、`BeforeUpdate` / `AfterUpdate`、`BeforeFind`、`AfterFind`、`BeforeDelete`。适合放通用逻辑（密码加密、默认值），但别塞太多业务，保持可追踪。

## 10. 性能与坑

- **N+1**：用 `Preload` / `Joins` 解决。
- **全表扫描**：`Find(&users)` 不加条件会查全表，务必分页。
- **隐式更新**：`Updates` 传结构体时零值字段会被忽略，需要用 `map` 才能更新为零值。
- **软删除**：查询默认过滤 `deleted_at`，`Unscoped()` 才包含已删除记录。
- 复杂报表查询，手写 SQL（`db.Raw` + `Scan`）往往比硬套 ORM 更清晰高效。

## 11. 自检

- [ ] 能说清 GORM 的三条默认约定（主键、表名、时间戳）
- [ ] 能写一个带事务的转账示例，说明为何要回滚
- [ ] 能解释 N+1 查询并用 `Preload` 解决
- [ ] 能说出 `Updates` 用结构体时零值字段被忽略的坑
