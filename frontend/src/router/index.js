import { createRouter, createWebHistory } from 'vue-router'
import Login from '@/views/Login.vue'
import Home from '@/views/Home.vue'
import Publish from '@/views/Publish.vue'

const routes = [
  { path: '/', redirect: '/login' },
  { path: '/login', component: Login },
  { path: '/home', component: Home },
  { path: '/publish', component: Publish },
  {
  path: '/createPlan',
  name: 'createPlan',
  component: () => import('../views/CreatePlan.vue')
},
{
  path: '/planList',
  name: 'planList',
  component: () => import('../views/PlanList.vue')
}
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫：没 token 不让进首页、发布页
router.beforeEach((to, from) => {
  const token = localStorage.getItem('token')
  if (to.path !== '/login' && !token) {
    return '/login'
  }
})

export default router