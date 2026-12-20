import { createRouter, createWebHistory } from 'vue-router';
import { ElMessage } from 'element-plus';
import { useUserStore } from '@/stores/user';

const routes = [
  {
    path: '/',
    component: () => import('@/layouts/DefaultLayout.vue'),
    children: [
      { path: '', name: 'home', component: () => import('@/views/Home.vue'), meta: { title: '计划广场' } },
      {
        path: 'plans/:id',
        name: 'plan-detail',
        component: () => import('@/views/PlanDetail.vue'),
        meta: { title: '计划详情' },
      },
      {
        path: 'publish',
        name: 'plan-create',
        component: () => import('@/views/PlanEdit.vue'),
        meta: { title: '发布训练计划', requiresAuth: true },
      },
      {
        path: 'plans/:id/edit',
        name: 'plan-edit',
        component: () => import('@/views/PlanEdit.vue'),
        meta: { title: '编辑训练计划', requiresAuth: true },
      },
      {
        path: 'my',
        name: 'my-plans',
        component: () => import('@/views/MyPlans.vue'),
        meta: { title: '我的计划', requiresAuth: true },
      },
      {
        path: 'profile',
        name: 'profile',
        component: () => import('@/views/Profile.vue'),
        meta: { title: '个人中心', requiresAuth: true },
      },
      {
        path: 'stats',
        name: 'stats',
        component: () => import('@/views/Stats.vue'),
        meta: { title: '数据看板', requiresAuth: true, requiresAdmin: true },
      },
      {
        path: 'admin',
        name: 'admin',
        component: () => import('@/views/Admin.vue'),
        meta: { title: '后台管理', requiresAuth: true, requiresAdmin: true },
      },
    ],
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/Login.vue'),
    meta: { title: '登录 / 注册' },
  },
  { path: '/:pathMatch(.*)*', redirect: '/' },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
});

// 前端第一层校验：登录态 + 角色
router.beforeEach((to) => {
  const store = useUserStore();

  if (to.meta.requiresAuth && !store.isLoggedIn) {
    ElMessage.warning('请先登录');
    return { name: 'login', query: { redirect: to.fullPath } };
  }

  if (to.meta.requiresAdmin && !store.isAdmin) {
    ElMessage.error('该页面仅管理员可访问');
    return { name: 'home' };
  }

  return true;
});

router.afterEach((to) => {
  document.title = `${to.meta.title || '首页'} · 校园练 CampusFit`;
});

export default router;
