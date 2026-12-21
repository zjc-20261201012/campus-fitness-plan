<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserStore } from '@/stores/user'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

// 菜单按角色区分：管理员多一项「管理后台」
const menus = computed(() => {
  const base = [
    { path: '/', title: '计划广场' },
    { path: '/my', title: '我的计划' },
    { path: '/publish', title: '发布计划' },
  ]
  if (userStore.isAdmin) base.push({ path: '/admin', title: '管理后台' })
  return base
})

const activePath = computed(() => {
  if (route.path.startsWith('/plan')) return '/'
  return route.path
})

function go(path) {
  if (route.path !== path) router.push(path)
}

async function handleCommand(command) {
  if (command === 'logout') {
    try {
      await ElMessageBox.confirm('确定要退出登录吗？', '提示', {
        confirmButtonText: '退出',
        cancelButtonText: '取消',
        type: 'warning',
      })
    } catch {
      return
    }
    userStore.logout()
    ElMessage.success('已退出登录')
    router.replace('/login')
    return
  }
  if (command === 'my') go('/my')
}
</script>

<template>
  <div class="layout">
    <header class="topbar">
      <div class="topbar-inner">
        <div class="brand" @click="go('/')">
          <span class="brand-mark">CF</span>
          <span class="brand-text">校园健身计划</span>
        </div>

        <nav class="nav">
          <button
            v-for="m in menus"
            :key="m.path"
            class="nav-item"
            :class="{ active: activePath === m.path }"
            @click="go(m.path)"
          >
            {{ m.title }}
          </button>
        </nav>

        <div class="right">
          <template v-if="userStore.isLoggedIn">
            <el-tag :type="userStore.isAdmin ? 'danger' : 'success'" effect="plain" size="small">
              {{ userStore.isAdmin ? '管理员' : '普通学生' }}
            </el-tag>
            <el-dropdown trigger="click" @command="handleCommand">
              <span class="user">
                <span class="avatar">{{ userStore.nickname.slice(0, 1) }}</span>
                <span class="user-name">{{ userStore.nickname }}</span>
              </span>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="my">我的计划</el-dropdown-item>
                  <el-dropdown-item command="logout" divided>退出登录</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
          <el-button v-else type="primary" size="small" @click="go('/login')">登录 / 注册</el-button>
        </div>
      </div>
    </header>

    <main class="content">
      <router-view />
    </main>
  </div>
</template>

<style scoped>
.layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.topbar {
  position: sticky;
  top: 0;
  z-index: 20;
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid var(--cf-border);
}

.topbar-inner {
  max-width: 1180px;
  margin: 0 auto;
  height: 62px;
  padding: 0 20px;
  display: flex;
  align-items: center;
  gap: 28px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  user-select: none;
}

.brand-mark {
  width: 32px;
  height: 32px;
  border-radius: 9px;
  background: var(--cf-primary);
  color: #fff;
  font-weight: 700;
  font-size: 13px;
  display: flex;
  align-items: center;
  justify-content: center;
  letter-spacing: 0.5px;
}

.brand-text {
  font-weight: 700;
  font-size: 16px;
  letter-spacing: 0.4px;
}

.nav {
  display: flex;
  gap: 4px;
  flex: 1;
}

.nav-item {
  border: none;
  background: transparent;
  color: var(--cf-text-2);
  font-size: 14px;
  padding: 8px 14px;
  border-radius: 999px;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  transition: all 0.16s ease;
}

.nav-item:hover {
  background: var(--cf-primary-light);
  color: var(--cf-primary-dark);
}

.nav-item.active {
  background: var(--cf-primary);
  color: #fff;
  font-weight: 600;
}

.right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  outline: none;
}

.avatar {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: var(--cf-primary-light);
  color: var(--cf-primary-dark);
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
}

.user-name {
  font-size: 14px;
  color: var(--cf-text);
}

.content {
  flex: 1;
  width: 100%;
  max-width: 1180px;
  margin: 0 auto;
  padding: 26px 20px 40px;
}

@media (max-width: 820px) {
  .topbar-inner {
    gap: 12px;
    padding: 0 12px;
  }
  .brand-text {
    display: none;
  }
  .nav {
    overflow-x: auto;
    scrollbar-width: none;
  }
  .nav::-webkit-scrollbar {
    display: none;
  }
  .nav-item {
    padding: 7px 10px;
    font-size: 13px;
  }
  .user-name {
    display: none;
  }
  .content {
    padding: 18px 14px 32px;
  }
}
</style>
