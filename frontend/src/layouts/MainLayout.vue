<script setup>
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessageBox } from 'element-plus'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()
const router = useRouter()
const route = useRoute()

// 侧边菜单；管理员额外看到管理后台
const menus = computed(() => {
  const base = [
    { index: '/home', title: '首页' },
    { index: '/plans', title: '计划广场' },
    { index: '/plans/mine', title: '我的发布' },
    { index: '/plans/new', title: '发布计划' },
  ]
  if (userStore.isAdmin) {
    base.push({ index: '/admin', title: '管理后台' })
  }
  return base
})

const activeIndex = computed(() => route.path)

async function handleLogout() {
  await ElMessageBox.confirm('确定要退出登录吗？', '提示', {
    confirmButtonText: '退出',
    cancelButtonText: '取消',
    type: 'warning',
  })
  userStore.logout()
  router.replace('/login')
}
</script>

<template>
  <el-container class="main-layout">
    <el-aside width="220px" class="aside">
      <div class="logo">校园健身计划</div>
      <el-menu :default-active="activeIndex" router background-color="#1f2d3d" text-color="#cfd8dc" active-text-color="#409eff">
        <el-menu-item v-for="m in menus" :key="m.index" :index="m.index">
          <span>{{ m.title }}</span>
        </el-menu-item>
      </el-menu>
    </el-aside>

    <el-container>
      <el-header class="header">
        <span class="role-tag">角色：{{ userStore.isAdmin ? '管理员' : '普通学生' }}</span>
        <div class="header-right">
          <span>{{ userStore.username }}</span>
          <el-button size="small" @click="handleLogout">退出登录</el-button>
        </div>
      </el-header>
      <el-main>
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<style scoped>
.main-layout {
  min-height: 100vh;
}
.aside {
  background-color: #1f2d3d;
}
.logo {
  height: 56px;
  line-height: 56px;
  text-align: center;
  color: #fff;
  font-weight: 600;
  font-size: 16px;
}
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid #eee;
}
.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}
.role-tag {
  color: #606266;
}
</style>
