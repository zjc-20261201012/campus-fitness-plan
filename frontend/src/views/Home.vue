<script setup>
import { computed } from 'vue'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()
const greeting = computed(() => (userStore.isAdmin ? '管理员您好' : '同学你好'))
</script>

<template>
  <div class="home">
    <h2>{{ greeting }}，{{ userStore.username }}</h2>
    <p class="desc">这是校园健身计划分享平台首页（前端骨架占位）。后续将接入运动分类、计划列表与分享内容。</p>
    <el-tag v-if="userStore.isAdmin" type="danger">管理员菜单已开启</el-tag>
    <el-tag v-else type="success">普通学生视图</el-tag>
  </div>
</template>

<style scoped>
.home {
  padding: 8px;
}
.desc {
  color: #606266;
  margin: 12px 0;
}
</style>
