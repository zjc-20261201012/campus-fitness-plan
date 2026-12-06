# 后端 · campus-fitness-plan

Express 分层骨架（routes / controllers / services / middlewares / models）。

## 技术栈

- Node.js + Express 5
- jsonwebtoken（JWT 鉴权）、bcryptjs（密码加密）、cors
- 当前演示使用内存数据存储；接入 MySQL 后在 `models/` 层替换为 DAO，service 接口不变

## 启动

```bash
npm install
npm run dev      # node --watch，默认 http://localhost:3000
```

## 目录结构

```
src/
├── config/        # 环境配置
├── middlewares/  # 统一返回、JWT 鉴权与角色中间件
├── models/        # 数据存储（当前内存）
├── services/      # 业务逻辑
├── controllers/   # 请求处理
├── routes/         # 路由定义
└── data/          # 种子数据
```

## 接口概览（统一返回 `{ code, message, data }`）

### 鉴权
| 方法 | 路径 | 说明 | 鉴权 |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | 注册 | 否 |
| POST | `/api/auth/login` | 登录，返回 Token | 否 |
| GET | `/api/auth/profile` | 当前用户信息 | 是 |

### 训练计划
| 方法 | 路径 | 说明 | 鉴权 |
| --- | --- | --- | --- |
| GET | `/api/plans` | 分页列表，支持 `categoryId`、`keyword`、`status`、`page`、`pageSize` | 否 |
| GET | `/api/plans/mine` | 我的发布 | 是 |
| GET | `/api/plans/:id` | 详情 | 否 |
| POST | `/api/plans` | 新增计划 | 是 |
| PUT | `/api/plans/:id` | 编辑计划 | 是（作者/管理员） |
| DELETE | `/api/plans/:id` | 删除计划 | 是（作者/管理员） |
| PATCH | `/api/plans/:id/status` | 状态流转 | 是 |

### 分类
| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/categories` | 分类列表 |

## 状态枚举

`draft` 草稿 → `pending` 待审核 → `published` 已发布 / `rejected` 已驳回。

## 演示账号

- 管理员：`admin` / `123456`
- 学生：`student01` / `123456`
