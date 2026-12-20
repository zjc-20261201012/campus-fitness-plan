<template>
  <div class="layout">
    <header class="header">
      <div class="header-inner">
        <router-link to="/" class="brand">
          <span class="brand-logo">练</span>
          <span class="brand-text">
            <strong>校园练</strong>
            <small>CampusFit</small>
          </span>
        </router-link>

        <nav class="nav">
          <router-link to="/" class="nav-item" :class="{ active: route.name === 'home' }">计划广场</router-link>
          <router-link v-if="store.isLoggedIn" to="/my" class="nav-item" :class="{ active: route.name === 'my-plans' }">
            我的计划
          </router-link>
          <router-link v-if="store.isAdmin" to="/stats" class="nav-item" :class="{ active: route.name === 'stats' }">
            数据看板
          </router-link>
          <router-link v-if="store.isAdmin" to="/admin" class="nav-item" :class="{ active: route.name === 'admin' }">
            后台管理
          </router-link>
        </nav>

        <div class="actions">
          <el-button type="primary" round @click="goPublish">
            <el-icon><Plus /></el-icon>
            <span class="publish-text">发布计划</span>
          </el-button>

          <template v-if="store.isLoggedIn">
            <el-dropdown trigger="click" @command="onCommand">
              <span class="user-trigger">
                <el-avatar :size="34" :src="store.user?.avatar || ''">
                  {{ store.displayName.slice(0, 1) }}
                </el-avatar>
                <span class="user-name">{{ store.displayName }}</span>
                <el-icon><ArrowDown /></el-icon>
              </span>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="profile">个人中心</el-dropdown-item>
                  <el-dropdown-item command="my">我的计划</el-dropdown-item>
                  <el-dropdown-item v-if="store.isAdmin" command="admin">后台管理</el-dropdown-item>
                  <el-dropdown-item divided command="logout">退出登录</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
          <el-button v-else text @click="router.push('/login')">登录 / 注册</el-button>
        </div>
      </div>
    </header>

    <main class="main">
      <router-view />
    </main>

    <footer class="footer">
      <p>校园练 CampusFit · 校园健身训练计划分享平台</p>
      <p class="footer-sub">《Web 前端开发技术》课程作品 · Vue3 + Express + MySQL</p>
    </footer>
  </div>
</template>

<script setup>
import { useRoute, useRouter } from 'vue-router';
import { ElMessageBox } from 'element-plus';
import { useUserStore } from '@/stores/user';

const route = useRoute();
const router = useRouter();
const store = useUserStore();

function goPublish() {
  if (!store.isLoggedIn) {
    router.push({ name: 'login', query: { redirect: '/publish' } });
    return;
  }
  router.push('/publish');
}

async function onCommand(command) {
  if (command === 'profile') router.push('/profile');
  if (command === 'my') router.push('/my');
  if (command === 'admin') router.push('/admin');
  if (command === 'logout') {
    await ElMessageBox.confirm('确定要退出登录吗？', '提示', { type: 'warning' });
    store.logout();
    router.push('/');
  }
}
</script>

<style scoped>
.layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.header {
  position: sticky;
  top: 0;
  z-index: 20;
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--cf-line);
}

.header-inner {
  max-width: 1180px;
  margin: 0 auto;
  height: 64px;
  padding: 0 20px;
  display: flex;
  align-items: center;
  gap: 24px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 9px;
}

.brand-logo {
  width: 38px;
  height: 38px;
  border-radius: 12px;
  background: linear-gradient(135deg, #0f7a38, #22c55e);
  color: #fff;
  display: grid;
  place-items: center;
  font-size: 19px;
  font-weight: 700;
}

.brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1.1;
}

.brand-text strong {
  font-size: 18px;
  letter-spacing: 1px;
}

.brand-text small {
  font-size: 10px;
  color: var(--cf-gray);
  letter-spacing: 1.5px;
}

.nav {
  display: flex;
  align-items: center;
  gap: 6px;
  flex: 1;
}

.nav-item {
  padding: 8px 14px;
  border-radius: 10px;
  font-size: 14px;
  color: #475569;
}

.nav-item:hover {
  background: #f1f5f3;
}

.nav-item.active {
  background: var(--cf-green-soft);
  color: var(--cf-green-dark);
  font-weight: 600;
}

.actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.user-trigger {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 20px;
}

.user-trigger:hover {
  background: #f1f5f3;
}

.user-name {
  font-size: 14px;
  max-width: 90px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.main {
  flex: 1;
}

.footer {
  border-top: 1px solid var(--cf-line);
  padding: 22px 20px 28px;
  text-align: center;
  color: var(--cf-gray);
  font-size: 13px;
  background: #fff;
}

.footer-sub {
  margin-top: 6px;
  font-size: 12px;
  color: #94a3b8;
}

@media (max-width: 768px) {
  .header-inner {
    height: 58px;
    gap: 10px;
    padding: 0 12px;
    flex-wrap: wrap;
  }

  .brand-text small,
  .user-name,
  .publish-text {
    display: none;
  }

  .nav {
    order: 3;
    width: 100%;
    overflow-x: auto;
    padding-bottom: 6px;
  }

  .nav-item {
    padding: 6px 10px;
    white-space: nowrap;
  }

  .actions {
    margin-left: auto;
  }
}
</style>
