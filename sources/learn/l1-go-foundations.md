# Go 基础语法系统梳理

> 学习资料 · Go 后端工程阶段。把散落的语法点串成一条主线：从变量与类型，到流程控制、函数、复合类型，再到接口与错误处理的工程习惯。

## 1. Go 的定位与设计取舍

Go 是一门静态类型、编译型、自带并发模型的语言。它的设计目标很明确：**简单、可读、适合大规模工程与并发服务**。理解几个取舍，后面很多语法就顺了：

- 没有类继承，用**组合 + 接口**代替。
- 没有异常（try/catch），用**显式 error 返回值**。
- 没有泛型（旧版本）——1.18 起加入，但日常仍以简单类型为主。
- 强制格式（`gofmt`）与显式导入，减少团队风格分歧。

## 2. 变量、常量与基本类型

```go
var a int = 10          // 显式声明
b := 20                 // 短声明，函数内常用
const Pi = 3.14159      // 常量

var (
    name string = "mew"
    age  int
)
```

基本类型：

| 类别 | 类型 |
|---|---|
| 有符号整数 | `int` `int8/16/32/64` |
| 无符号整数 | `uint` `uint8(byte)` `uint64` `uintptr` |
| 浮点 | `float32` `float64` |
| 复数 | `complex64` `complex128` |
| 布尔 | `bool` |
| 字符串 | `string`（UTF-8，不可变） |

**要点**：`int` 的宽度依赖平台（32/64 位），涉及网络协议或文件存储时应显式用定长类型，避免跨平台差异。

## 3. 流程控制

```go
// if：条件不用括号，支持初始化语句
if v, err := strconv.Atoi(s); err == nil {
    fmt.Println(v)
} else {
    fmt.Println("bad number")
}

// for：Go 只有一种循环关键字
for i := 0; i < 10; i++ {}
for condition {}
for { /* 无限循环，靠 break 退出 */ }

// switch：默认不贯穿，需要 fallthrough 才继续
switch x {
case 1, 2:
    fmt.Println("small")
default:
    fmt.Println("other")
}
```

## 4. 函数

```go
func add(a, b int) int { return a + b }

// 多返回值：Go 的标志性写法
func divide(a, b int) (int, error) {
    if b == 0 {
        return 0, errors.New("division by zero")
    }
    return a / b, nil
}

// 命名返回值
func split(sum int) (x, y int) {
    x = sum * 4 / 9
    y = sum - x
    return // 裸返回，返回已命名的 x、y
}

// 可变参数
func sum(nums ...int) int {
    total := 0
    for _, n := range nums { total += n }
    return total
}
```

**函数是一等公民**：可以赋值给变量、作为参数传递、作为返回值。这是回调与中间件的基础。

## 5. 复合类型

### 数组与切片

```go
arr := [3]int{1, 2, 3}      // 数组：长度固定
sli := []int{1, 2, 3}        // 切片：长度可变，底层是数组

sli = append(sli, 4)         // 追加，可能触发扩容
sub := sli[1:3]              // 切片共享底层数组！
```

**坑点**：切片是引用视图，`sub` 与原切片共享底层数组，修改 `sub` 会影响原数据。需要独立副本时用 `copy` 或 `slices.Clone`。

### map

```go
m := map[string]int{"go": 1, "sol": 2}
v, ok := m["missing"]   // ok 判断键是否存在
delete(m, "go")
```

map 是引用类型，未初始化（`nil`）的 map 只能读不能写，写入前必须 `make`。

### 结构体

```go
type User struct {
    ID   int
    Name string
    Age  int `json:"age"` // 结构体标签：序列化时会用到
}

u := User{ID: 1, Name: "mew"}
```

## 6. 指针

```go
n := 10
p := &n      // p 是 n 的地址，类型 *int
*p = 20      // 通过指针修改 n

func inc(x *int) { *x++ }  // 函数内修改外部变量
```

- Go 没有指针运算，比 C 安全。
- **值传递**：Go 所有参数传递都是值传递。传指针只是把地址这个"值"复制过去，从而能改到原对象。
- 结构体较大或需要修改原对象时传指针；小结构体只读时传值即可。

## 7. 接口

```go
type Speaker interface {
    Speak() string
}

type Dog struct{}
func (d Dog) Speak() string { return "wang" }

// 隐式实现：Dog 不需要显式声明 implements
var s Speaker = Dog{}
```

**核心思想**：接口定义"能做什么"，由类型隐式满足。这带来两个工程价值：

- **解耦**：调用方依赖接口而非具体实现，便于替换与测试（mock）。
- **小接口原则**：接口越小越灵活。Go 常见 `io.Reader`、`io.Writer` 这类单方法接口。

`interface{}`（1.18 起可用 `any`）表示任意类型，配合类型断言使用：

```go
var x any = 42
n, ok := x.(int) // 类型断言
```

## 8. 错误处理

```go
f, err := os.Open("file.txt")
if err != nil {
    return fmt.Errorf("open file failed: %w", err) // %w 包裹原始错误
}
defer f.Close()
```

- **错误即值**：显式检查 `err != nil`，不要忽略。
- `defer` 保证资源释放（类似其他语言的 finally），多个 defer 按**后进先出**执行。
- `%w` 包裹错误可保留错误链，用 `errors.Is` / `errors.As` 向上追溯。
- `panic`/`recover` 只用于真正不可恢复的情形，不要当普通错误处理。

## 9. 工程习惯清单

- 用 `gofmt` 格式化，用 `go vet` 静态检查。
- 导出标识符（大写开头）要有注释。
- 错误要带上下文，方便定位。
- 切片、map 作为引用类型，传参时留意共享与拷贝。
- 接口定义在**使用方**，而不是实现方。

## 10. 自检

- [ ] 能说清切片与数组的区别，以及切片共享底层数组带来的坑
- [ ] 能解释"Go 是值传递"这句话，以及传指针为什么能改原对象
- [ ] 能写一个带 `error` 返回的函数，并用 `%w` 包裹错误
- [ ] 能解释接口隐式实现带来的解耦价值
