# 校园练 CampusFit · 校园健身训练计划分享平台

《Web 前端开发技术》技能考核作品。前后端分离实现，覆盖考核表 1 的 6 个必做模块：

**Vue3 + Vue Router + Pinia + Element Plus + Axios** ｜ **Node.js(Express) + JWT + MySQL** ｜ 图片上传 + Excel 导出 ｜ ECharts 统计看板

---

## 一、为什么做 / 为谁做 / 有什么价值

**为什么做**：身边同学想健身，但网上计划要么是健身房器械党，要么是营销号复制粘贴，宿舍党、体测党找不到"今天就能照着做"的方案；同时校田径队、健身社的同学有成熟经验，却没有地方沉淀和分享。

**为谁做**：在校大学生，尤其是
- 想减脂/增强体质但没有训练基础的大一、大二学生；
- 需要备战体测（800/1000 米、引体向上）的学生；
- 宿舍空间小、没有器械，只能徒手训练的学生；
- 有训练经验、愿意分享计划的老手（内容贡献者）。

**有什么价值**：把"同学亲测有效"的计划结构化（分类 / 难度 / 时长 / 部位 / 频率），配合审核机制过滤广告和错误动作，让一个想开始健身的人 3 分钟内找到可执行方案；也让分享者的经验被收藏、点赞和复用，形成校园内的运动互助氛围。

> 以上三问同时写入项目报告与《项目成果交付清单》（见 `docs/项目成果交付清单.md`），答辩时按此口径口头作答；访谈留痕需小组在第 11–12 周完成并作为报告附件提交。

---

## 二、功能清单（对应考核表 1）

| 序号 | 考核模块 | 本项目实现 | 验收要点 |
| --- | --- | --- | --- |
| 1 | 用户注册登录与角色权限 | 注册 / 登录 / JWT 鉴权 / bcrypt 密码加密 / `user`、`admin` 两种角色 / 账号禁用 | 前端路由守卫 + 后端 `authRequired`、`roleRequired` 双层校验；禁用账号立即失效 |
| 2 | 核心业务数据管理 | 训练计划 CRUD、分类管理、分页、关键字搜索、状态流转（草稿→待审核→已发布/已驳回→下架） | 管理员审核、驳回原因、状态日志 `plan_logs` 全记录 |
| 3 | 文件上传 / 数据导入导出 | 计划封面图片上传（multer，类型 + 2MB 限制）；计划列表导出 Excel（exceljs） | 上传后立即可回显；导出文件含分类、状态、互动数据 |
| 4 | 数据统计看板 | 4 个指标卡 + 4 张 ECharts 图表（近 7 天趋势、分类分布、状态占比、热门 TOP5） | 全部来自 MySQL 真实数据，仅管理员可见 |
| 5 | 后台管理 | 计划审核（通过/驳回）、分类维护（增删改/启停）、用户启用禁用 | 三个 Tab 均可实际操作，操作后前台即时生效 |
| 6 | 工程质量 | 统一响应 `{code,message,data}`、统一异常处理、express-validator 参数校验、分层目录、README 一键启动、Git 提交记录 | 见下文"接口规范"与"启动步骤" |

### 亮点（可作为创新亮点答辩）
1. **状态机 + 流转日志**：计划每次状态变化都写入 `plan_logs`，详情页可视化展示"谁在什么时候把计划从什么状态改成了什么状态"，审核可追溯。
2. **点赞 / 收藏事务化**：明细表与计数字段在同一事务中更新，并用 `FOR UPDATE` 防并发，避免"点了赞但数字没变"。
3. **无封面也不丑**：计划未上传封面时按分类生成渐变占位封面，不依赖外链图片，演示环境更稳定。
4. **单端口部署**：`npm run build` 后由 Express 直接托管 `web/dist`，现场只需启动一个服务即可演示。

---

## 三、目录结构

```
campus-fit/
├─ package.json              # 根脚本：install:all / db:init / dev / build
├─ sql/init.sql              # 建库建表 + 演示数据（含 6 张表、外键）
├─ server/                   # 后端（Express）
│  ├─ .env.example           # 环境变量模板
│  ├─ scripts/init-db.js     # 一键执行 sql/init.sql
│  ├─ uploads/               # 上传图片存放目录
│  └─ src/
│     ├─ index.js            # 启动入口（连接检测、优雅退出）
│     ├─ app.js              # 中间件、路由挂载、静态托管
│     ├─ config/             # 环境配置
│     ├─ db/pool.js          # MySQL 连接池 + 慢 SQL 日志
│     ├─ middleware/         # auth / error / validate / upload
│     ├─ routes/             # 路由与参数校验规则
│     ├─ controllers/        # 接收请求、组织响应
│     ├─ services/           # 业务逻辑与 SQL（planService / statsService）
│     └─ utils/              # AppError、asyncHandler、JWT、统一响应
└─ web/                      # 前端（Vite + Vue3）
   ├─ vite.config.js         # /api、/uploads 开发代理
   └─ src/
      ├─ main.js             # 注册 Pinia / Router / Element Plus
      ├─ api/                # 按模块拆分的接口封装
      ├─ utils/request.js    # axios 拦截器（带 token、统一解包与报错）
      ├─ stores/user.js      # Pinia 用户状态（token 持久化）
      ├─ router/index.js     # 路由表 + 登录/角色守卫
      ├─ layouts/            # 顶部导航布局
      ├─ components/         # PlanCard 等复用组件
      └─ views/              # 登录、广场、详情、发布、我的、看板、后台、个人中心
```

---

## 四、快速启动（Windows / macOS 通用）

### 0. 环境要求
- Node.js **18+**（推荐 20 LTS）
- MySQL **8.0**（5.7 也可）
- 无需 Docker

### 1. 安装依赖
在项目根目录执行：

```bash
npm run install:all
```

等价于分别执行 `npm install --prefix server` 和 `npm install --prefix web`。

### 2. 配置数据库连接
复制 `server/.env.example` 为 `server/.env`，按本机 MySQL 修改：

```ini
PORT=3000
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=你的MySQL密码
DB_NAME=campus_fit
JWT_SECRET=campus-fit-secret-please-change
```

> `.env` 已被 `.gitignore` 忽略，不会提交到仓库；组员拉代码后各自复制一份即可。

### 3. 初始化数据库（一键建库建表 + 演示数据）
确保 MySQL 服务已启动，然后：

```bash
npm run db:init
```

看到 `数据库 campus_fit 初始化完成` 即成功。也可以手动执行：
`mysql -u root -p < sql/init.sql`

### 4. 启动项目（前后端一起）
```bash
npm run dev
```

- 前端：http://localhost:5173 （Vite 自动打开）
- 后端：http://localhost:3000 （`/api/health` 可检查数据库连接）

### 5. 生产模式（现场答辩推荐，单端口）
```bash
npm run build     # 构建前端到 web/dist
npm start         # Express 同时托管接口和页面
```
访问 http://localhost:3000 即可，整个演示只需要一个服务、一个端口。

### 演示账号
| 角色 | 账号 | 密码 | 说明 |
| --- | --- | --- | --- |
| 管理员 | `admin` | `123456` | 审核计划、管理分类和用户、查看看板 |
| 普通用户 | `linxiaoyu` | `123456` | 有已发布 / 待审核计划 |
| 普通用户 | `chenhao` | `123456` | 田径队用户，多条计划 |
| 普通用户 | `wangjing` | `123456` | 已被禁用，用于演示登录拦截 |

---

## 五、接口规范

统一响应：

```json
{ "code": 0, "message": "ok", "data": {} }
```

- `code = 0` 成功；非 0 为业务/系统错误，HTTP 状态码同步（400 参数错误、401 未登录、403 无权限、404 不存在、500 服务异常）。
- 需要登录的接口在请求头携带：`Authorization: Bearer <token>`。

| 方法 | 路径 | 说明 | 权限 |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | 注册（账号 3-20 位，密码 6-20 位） | 公开 |
| POST | `/api/auth/login` | 登录，返回 token + 用户信息 | 公开 |
| GET | `/api/auth/profile` | 当前用户资料 + 发布/获赞/收藏统计 | 登录 |
| PUT | `/api/auth/profile` | 修改昵称、头像、简介 | 登录 |
| PUT | `/api/auth/password` | 修改密码 | 登录 |
| GET | `/api/categories` | 分类列表（管理员可 `?all=1` 看停用项） | 公开 |
| POST / PUT / DELETE | `/api/categories`、`/api/categories/:id` | 分类增改删 | 管理员 |
| GET | `/api/plans` | 计划分页列表，支持 `page/pageSize/keyword/categoryId/level/sort/scope` | 公开（scope=mine/collected 需登录） |
| GET | `/api/plans/:id` | 计划详情（含状态日志，浏览量 +1） | 公开（非发布状态仅作者/管理员） |
| POST | `/api/plans` | 新建计划（`submit:true` 直接提交审核） | 登录 |
| PUT | `/api/plans/:id` | 编辑计划（草稿/已驳回可编辑） | 作者/管理员 |
| DELETE | `/api/plans/:id` | 删除计划（草稿/驳回/下架可删） | 作者/管理员 |
| PATCH | `/api/plans/:id/status` | 状态流转 `submit` / `offline` / `republish` | 作者/管理员 |
| PATCH | `/api/plans/:id/audit` | 审核 `published` / `rejected`（驳回必填原因） | 管理员 |
| POST | `/api/plans/:id/like` | 点赞 / 取消点赞（切换） | 登录 |
| POST | `/api/plans/:id/collect` | 收藏 / 取消收藏（切换） | 登录 |
| GET | `/api/plans/export` | 导出 Excel（管理员可 `scope=all` 导出全平台） | 登录 |
| POST | `/api/upload` | 图片上传，字段名 `file` | 登录 |
| GET | `/api/admin/users` | 用户分页列表（关键字/角色/状态） | 管理员 |
| PATCH | `/api/admin/users/:id/status` | 启用 / 禁用用户 | 管理员 |
| GET | `/api/admin/stats/overview` | 看板指标卡 | 管理员 |
| GET | `/api/admin/stats/charts` | 看板图表数据 | 管理员 |
| GET | `/api/health` | 健康检查（含数据库状态） | 公开 |

### 双层校验说明
- **前端第一层**：`router` 的 `meta.requiresAuth / requiresAdmin` 守卫 + Element Plus 表单规则（必填、长度、格式、两次密码一致）。
- **后端第二层**：`authRequired` 解析 JWT 并实时查库校验账号状态；`roleRequired('admin')` 拦截越权；`express-validator` 对所有入参做类型/长度校验，校验失败统一 400 返回具体原因。

---

## 六、数据库设计（6 张表，均带外键）

| 表 | 作用 | 关键字段 |
| --- | --- | --- |
| `users` | 用户 | `username` 唯一、`password`(bcrypt)、`role`、`status` |
| `categories` | 训练分类 | `name` 唯一、`sort`、`status` |
| `plans` | 训练计划（核心主体） | `category_id`→categories、`author_id`→users、`status` 五态、`like_count/collect_count/view_count` |
| `plan_likes` | 点赞明细 | 唯一键 `(plan_id, user_id)`，级联删除 |
| `plan_collects` | 收藏明细 | 唯一键 `(plan_id, user_id)`，级联删除 |
| `plan_logs` | 状态流转日志 | `from_status`、`to_status`、`operator_id`、`remark` |

状态机：

```
draft(草稿) --submit--> pending(待审核) --审核通过--> published(已发布) --下架--> offline(已下架)
                                   \--审核驳回--> rejected(已驳回) --修改后重新提交--> pending
offline --republish--> pending
```

数据库导出（答辩可展示）：`mysqldump -u root -p campus_fit > campus_fit.sql`

---

## 七、演示流程（建议 8 分钟）

1. **未登录**浏览计划广场：搜索"体测"、按分类"宿舍徒手"筛选、翻页（模块 2）。
2. 点开计划详情，尝试点赞 → 跳转登录（前端守卫）。
3. 用 `linxiaoyu / 123456` 登录，点赞 + 收藏，数字实时变化。
4. 进入「我的计划」→ 新建计划，填写标题/分类/难度/内容，上传封面图，先「保存草稿」，再「提交审核」（模块 2、3）。
5. 退出，用 `admin / 123456` 登录 → 「后台管理」→ 计划审核：通过刚才的计划；对另一条填写驳回原因（模块 5）。
6. 「分类管理」新增/编辑/停用分类；「用户管理」禁用 `wangjing`（模块 5）。
7. 打开「数据看板」展示 4 张图表与指标卡（模块 4）。
8. 「我的计划」导出 Excel，打开文件展示数据（模块 3）。
9. 展示 `plan_logs` 状态日志与 Git 提交记录，讲解分工与关键代码（模块 6）。

---

## 八、常见问题

| 现象 | 原因 / 解决 |
| --- | --- |
| 启动报 `ER_ACCESS_DENIED_ERROR` | `server/.env` 中 `DB_USER/DB_PASSWORD` 与本机 MySQL 不一致 |
| 启动报 `ECONNREFUSED 3306` | MySQL 服务未启动（Windows 在"服务"里启动 MySQL80） |
| 页面能开但接口 500 / 一直 loading | 后端未启动，或 `npm run db:init` 未执行 |
| 图片上传成功但显示 404 | 确认访问的是 3000/5173 且后端 `uploads` 目录存在；开发代理已配置 `/uploads` |
| 端口被占用 | 修改 `server/.env` 的 `PORT`；前端端口在 `web/vite.config.js` 的 `server.port` |
| 中文乱码 | 数据库已统一 `utf8mb4`；导入 SQL 时加 `--default-character-set=utf8mb4` |
| 登录后刷新掉登录态 | token 存在 `localStorage` 的 `cf_token`，清除浏览器数据会退出，重新登录即可 |
| `npm run dev` 提示 concurrently 不存在 | 先执行根目录 `npm install`（安装 concurrently） |

---

## 九、Git 与分工建议

仓库已包含 `.gitignore`（忽略 `node_modules`、`dist`、`.env`、上传文件、日志）。

建议按考核表 3 的阶段提交，每条提交对应到人：

```bash
git config user.name "你的名字"
git config user.email "你的邮箱"
git add .
git commit -m "feat(plan): 完成计划发布与审核流程"
git push
```

| 成员 | 负责模块 | 建议提交前缀 |
| --- | --- | --- |
| 组长 A | 项目初始化、鉴权、计划 CRUD、整体联调 | `feat(auth)` / `feat(plan)` |
| 成员 B | 分类管理、状态流转、后台审核 | `feat(admin)` |
| 成员 C | 图片上传、Excel 导出、统计看板 | `feat(upload)` / `feat(stats)` |
| 成员 D | 前端页面、路由守卫、样式适配、文档 | `feat(web)` / `docs` |

> 答辩前请每位组员用自己的 Git 身份提交自己写的部分，确保 `git log` 能对应到人；AI 辅助开发情况需在《项目成果交付清单文档》中如实声明。

---

## 十、AI 辅助开发声明（可直接粘贴到交付清单）

> 本项目在开发过程中使用了 AI 编程助手辅助完成部分代码骨架、样式与文档初稿，所有代码均经小组成员阅读、修改与联调验证，核心业务逻辑（JWT 鉴权、状态流转、点赞收藏事务、统计 SQL）能够现场逐段解释。

---

## 十一、后续可扩展

- 训练打卡与连续天数、计划评论与回复；
- 计划导入（Excel 模板批量导入）、消息通知；
- 训练动作视频上传与转码；
- 移动端 PWA / 小程序端。
