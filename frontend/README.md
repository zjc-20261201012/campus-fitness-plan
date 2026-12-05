# 前端 · 校园健身计划分享平台

Vite + Vue 3 前端工程。

## 技术栈

- Vue 3（`<script setup>`）
- Vue Router 4
- Pinia（登录态管理）
- Element Plus + 图标
- axios（统一封装拦截器）

## 启动

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # 生产构建，产物在 dist/
```

## 目录说明

```
src/
├── api/          # 接口封装（auth、category）
├── assets/       # 静态资源与全局样式
├── layouts/      # 主布局（侧边菜单、顶栏、退出登录）
├── router/       # 路由表与守卫
├── stores/       # Pinia store（user 登录态）
├── utils/        # axios 实例与拦截器
└── views/        # 页面：Login / Register / Home / Admin
```

## 接口约定

后端统一返回格式：`{ code, message, data }`，成功 `code` 为 `0` 或 `200`。受保护接口在请求头携带 `Authorization: Bearer <token>`。

开发环境通过 Vite 代理把 `/api` 转发到 `http://localhost:3000`（见 `vite.config.js`）。
