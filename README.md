# campus-fitness-plan
校园健身训练计划分享平台

## 组员分工

- 张景程(A)：架构、数据库、登录鉴权、路由守卫、联调、部署
- 汤维城(B)：训练计划发布/列表/搜索分页、图片上传
- 柳欣浩(C)：后台管理：审核、分类维护、用户启用禁用
- 符宇弘(D)：统计看板、收藏、原型、报告、测试

## 环境要求

- Node.js 18+
- npm 9+
- Git
- MySQL 8.x（后端数据库）

## 目录结构（规划）

```
campus-fitness-plan/
├── frontend/        # 前端：Vite + Vue3 + Vue Router + Pinia + Element Plus + axios
├── backend/         # 后端：Express + 分层 routes/controllers/services（组长 A 搭建）
└── README.md
```

## 快速启动

1. 克隆仓库

   ```bash
   git clone https://github.com/zjc-20261201012/campus-fitness-plan.git
   cd campus-fitness-plan
   ```

2. 前端依赖安装与启动

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

3. 浏览器访问 http://localhost:5173

> 后端与数据库启动步骤随后端骨架完成后补充。

## 技术栈

- 前端：Vue 3、Vite、Vue Router 4、Pinia、Element Plus、axios
- 后端：Express（规划）
- 数据库：MySQL 8.x
- 鉴权：bcrypt 密码加密 + JWT，角色字段 `student / admin`

## 本周进度（第 13 周 · 地基）

- 前端工程初始化，路由骨架与路由守卫空壳
- 登录页 / 注册页表单与校验、axios 请求拦截器（自动携带 Token）、Pinia 登录态 store
- 后端骨架、注册/登录接口、数据库脚本与种子数据由对应组员并行推进
