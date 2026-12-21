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
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    children: [
      {
        path: '',
        name: 'Home',
        component: () => import('@/views/Home.vue'),
        meta: { title: '计划广场' },
      },
      {
        path: 'my',
        name: 'MyPlans',
        component: () => import('@/views/MyPlans.vue'),
        meta: { title: '我的计划', requiresAuth: true },
      },
      {
        path: 'publish',
        name: 'PlanCreate',
        component: () => import('@/views/PlanEdit.vue'),
        meta: { title: '发布计划', requiresAuth: true },
      },
      {
        path: 'plan/:id/edit',
        name: 'PlanEdit',
        component: () => import('@/views/PlanEdit.vue'),
        meta: { title: '编辑计划', requiresAuth: true },
      },
      {
        path: 'plan/:id',
        name: 'PlanDetail',
        component: () => import('@/views/PlanDetail.vue'),
        meta: { title: '计划详情' },
      },
      {
        path: 'admin',
        name: 'Admin',
        component: () => import('@/views/Admin.vue'),
        meta: { title: '管理后台', requiresAuth: true, roles: ['admin'] },
      },
    ],
  },
  // 旧链接兼容
  { path: '/register', redirect: '/login?tab=register' },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

// 全局守卫：未登录拦截登录态页面；角色不符合的页面回首页
router.beforeEach((to) => {
  const userStore = useUserStore()
  document.title = to.meta.title ? `${to.meta.title} · 校园健身计划分享平台` : '校园健身计划分享平台'

  if (to.meta.public) {
    if (userStore.isLoggedIn) return { path: '/' }
    return true
  }

  if (to.meta.requiresAuth && !userStore.isLoggedIn) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }

  if (to.meta.roles && !to.meta.roles.includes(userStore.role)) {
    return { path: '/' }
  }

  return true
})

export default router
