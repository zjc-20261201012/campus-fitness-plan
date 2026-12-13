<template>
  <div class="home-page">
    <el-card class="main-card">
      <template #header>
        <div class="card-title">校园健身训练计划分享平台</div>
      </template>
      <div class="content-area">
        <h2>🏃 欢迎来到健身平台！</h2>
        <p>在这里可以发布、查看、点赞、收藏各类健身训练计划！</p >
        <div class="btn-wrap">
          <el-button type="primary" @click="goCreate">发布训练计划</el-button>
          <el-button @click="goList">查看全部训练计划</el-button>
          <el-button @click="logout">退出登录</el-button>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

const router = useRouter()

// 跳转到发布页面
const goCreate = () => {
  router.push("/createPlan")
}

// 跳转到计划列表页
const goList = () => {
  router.push("/planList")
}

// 退出登录
const logout = () => {
  localStorage.removeItem('token')
  ElMessage.success("已成功退出登录！")
  router.push("/login")
}
</script>

<style scoped>
.home-page {
  padding: 40px;
}
.main-card {
  max-width: 850px;
  margin: 0 auto;
}
.card-title {
  font-size: 20px;
  font-weight: bold;
  color: #333;
}
.content-area {
  text-align: center;
  padding: 30px 0;
}
.content-area h2 {
  margin-bottom: 12px;
  color: #222;
}
.content-area p {
  color: #666;
  margin-bottom: 35px;
  font-size: 15px;
}
.btn-wrap .el-button {
  margin: 0 8px;
}
</style>