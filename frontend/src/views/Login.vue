<template>
  <div class="login-wrap">
    <div class="login-card">
      <h2>校园健身训练平台</h2>
      <div class="form-item">
        <label>用户名</label>
        <input v-model="form.username" placeholder="请输入用户名" />
      </div>
      <div class="form-item">
        <label>密码</label>
        <input type="password" v-model="form.password" placeholder="请输入密码" />
      </div>
      <el-button @click="handleLogin">登录</el-button>
      <el-button @click="handleRegister">注册</el-button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { registerUser, loginUser } from '@/api/user'

const router = useRouter()
const form = ref({
  username: '',
  password: ''
})

// 登录
const handleLogin = async () => {
  console.log("👉 登录按钮点击！")
  try {
    const res = await loginUser(form.value)
    console.log("登录返回：", res)
    if (res.code === 0) {
      localStorage.setItem('token', res.data.token)
      ElMessage.success("登录成功！")
      router.push('/home')
    } else {
      ElMessage.error(res.message || "登录失败")
    }
  } catch (err) {
    console.log("登录报错：", err)
    ElMessage.error("请求异常")
  }
}

// 注册！！
const handleRegister = async () => {
  console.log("✅ 注册按钮被点击了！！")
  try {
    const res = await registerUser(form.value)
    console.log("后端完整返回：", res)
    if (res.code === 0) {
      ElMessage.success('注册成功，可以登录啦！')
    } else {
      ElMessage.error(res.message || '注册失败')
    }
  } catch (err) {
    console.log("请求出错：", err)
    ElMessage.error('请求出错！')
  }
}
</script>

<style scoped>
.login-wrap {
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f0f7ff;
}
.login-card {
  width: 420px;
  padding: 40px;
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}
h2 {
  text-align: center;
  color: #223;
  margin-bottom:30px;
}
.form-item {
  margin-bottom:20px;
}
label {
  display:block;
  margin-bottom:6px;
  color:#444;
}
input {
  width:100%;
  padding:12px 14px;
  border:1px solid #ddd;
  border-radius:8px;
}
.btn-login {
  width:100%;
  padding:13px;
  background:#2563eb;
  color:white;
  border:none;
  border-radius:10px;
  margin-top:10px;
  cursor:pointer;
}
.btn-reg {
  width:100%;
  padding:13px;
  background:#10b981;
  color:white;
  border:none;
  border-radius:10px;
  margin-top:10px;
  cursor:pointer;
}
</style>