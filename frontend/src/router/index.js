import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { title: '登录', public: true },
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/Register.vue'),
    meta: { title: '注册', public: true },
  },
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    redirect: '/home',
    children: [
      {
        path: 'home',
        name: 'Home',
        component: () => import('@/views/Home.vue'),
        meta: { title: '首页', requiresAuth: true },
      },
      {
        path: 'admin',
        name: 'Admin',
        component: () => import('@/views/Admin.vue'),
        meta: { title: '管理后台', requiresAuth: true, roles: ['admin'] },
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/home',
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

// 路由守卫：未登录拦截；按角色区分可访问页面（空壳，后续接菜单权限）
router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  document.title = `${to.meta.title || ''} · 校园健身计划分享平台`

  if (to.meta.public) {
    // 已登录访问登录/注册页，直接回首页
    if (userStore.isLoggedIn && (to.name === 'Login' || to.name === 'Register')) {
      return next('/home')
    }
    return next()
  }

  if (to.meta.requiresAuth && !userStore.isLoggedIn) {
    return next({ path: '/login', query: { redirect: to.fullPath } })
  }

  // 角色校验：页面限定角色时，角色不匹配回首页
  if (to.meta.roles && !to.meta.roles.includes(userStore.role)) {
    return next('/home')
  }

  next()
})

export default router
