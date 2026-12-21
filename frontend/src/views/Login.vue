<script setup>
import { reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const activeTab = ref(route.query.tab === 'register' ? 'register' : 'login')
const loading = ref(false)

const loginFormRef = ref()
const registerFormRef = ref()

const loginForm = reactive({ username: '', password: '' })
const registerForm = reactive({ username: '', nickname: '', email: '', password: '', confirm: '' })

watch(activeTab, (tab) => {
  router.replace({ path: '/login', query: tab === 'register' ? { tab: 'register' } : {} })
})

// 校验规则：用户名 3~20 位字母数字下划线；密码 6~20 位；邮箱格式
const usernameRule = [
  { required: true, message: '请输入用户名', trigger: 'blur' },
  { pattern: /^[a-zA-Z0-9_]{3,20}$/, message: '用户名需为 3~20 位字母、数字或下划线', trigger: 'blur' },
]

const passwordRule = [
  { required: true, message: '请输入密码', trigger: 'blur' },
  { min: 6, max: 20, message: '密码长度为 6~20 位', trigger: 'blur' },
]

const loginRules = {
  username: usernameRule,
  password: passwordRule,
}

const registerRules = {
  username: usernameRule,
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '邮箱格式不正确', trigger: ['blur', 'change'] },
  ],
  password: passwordRule,
  confirm: [
    { required: true, message: '请再次输入密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== registerForm.password) callback(new Error('两次输入的密码不一致'))
        else callback()
      },
      trigger: 'blur',
    },
  ],
}

function afterLogin(data) {
  ElMessage.success(`欢迎回来，${data?.user?.nickname || '同学'}`)
  const redirect = route.query.redirect
  router.replace(typeof redirect === 'string' ? redirect : '/')
}

async function handleLogin() {
  if (!loginFormRef.value) return
  const valid = await loginFormRef.value.validate().catch(() => false)
  if (!valid) return

  loading.value = true
  try {
    const data = await userStore.login({ username: loginForm.username.trim(), password: loginForm.password })
    afterLogin(data)
  } catch (err) {
    // 错误提示已由 axios 拦截器统一弹出
  } finally {
    loading.value = false
  }
}

async function handleRegister() {
  if (!registerFormRef.value) return
  const valid = await registerFormRef.value.validate().catch(() => false)
  if (!valid) return

  loading.value = true
  try {
    const data = await userStore.register({
      username: registerForm.username.trim(),
      nickname: registerForm.nickname.trim(),
      email: registerForm.email.trim(),
      password: registerForm.password,
    })
    ElMessage.success('注册成功，已自动登录')
    afterLogin(data)
  } catch (err) {
    // 错误提示已由 axios 拦截器统一弹出
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="auth">
    <div class="auth-left">
      <div class="brand">
        <span class="brand-mark">CF</span>
        <span>CampusFit</span>
      </div>
      <h1>把你的训练计划<br />分享给同校的人</h1>
      <p class="lead">宿舍徒手、体测冲刺、增肌增重、拉伸放松、减脂有氧 —— 找到适合自己的那一套。</p>
      <ul class="bullets">
        <li>按分类、难度快速筛选</li>
        <li>发布自己的计划，等审核上线</li>
        <li>管理草稿、已发布与已驳回内容</li>
      </ul>
    </div>

    <div class="auth-right">
      <div class="card">
        <div class="tabs">
          <button class="tab" :class="{ active: activeTab === 'login' }" @click="activeTab = 'login'">登录</button>
          <button class="tab" :class="{ active: activeTab === 'register' }" @click="activeTab = 'register'">
            注册
          </button>
        </div>

        <!-- 登录 -->
        <el-form
          v-show="activeTab === 'login'"
          ref="loginFormRef"
          :model="loginForm"
          :rules="loginRules"
          label-position="top"
          size="large"
          @submit.prevent="handleLogin"
        >
          <el-form-item label="用户名" prop="username">
            <el-input v-model="loginForm.username" placeholder="请输入用户名" clearable />
          </el-form-item>
          <el-form-item label="密码" prop="password">
            <el-input
              v-model="loginForm.password"
              type="password"
              placeholder="请输入密码"
              show-password
              @keyup.enter="handleLogin"
            />
          </el-form-item>
          <el-button type="primary" class="submit" :loading="loading" @click="handleLogin">登录</el-button>
          <p class="tip">演示账号：admin / 123456（管理员）　linxiaoyu / 123456（学生）</p>
        </el-form>

        <!-- 注册 -->
        <el-form
          v-show="activeTab === 'register'"
          ref="registerFormRef"
          :model="registerForm"
          :rules="registerRules"
          label-position="top"
          size="large"
        >
          <el-form-item label="用户名" prop="username">
            <el-input v-model="registerForm.username" placeholder="3~20 位字母、数字或下划线" clearable />
          </el-form-item>
          <el-form-item label="昵称">
            <el-input v-model="registerForm.nickname" placeholder="不填则默认与用户名一致" clearable />
          </el-form-item>
          <el-form-item label="邮箱" prop="email">
            <el-input v-model="registerForm.email" placeholder="example@mail.com" clearable />
          </el-form-item>
          <el-form-item label="密码" prop="password">
            <el-input v-model="registerForm.password" type="password" placeholder="6~20 位" show-password />
          </el-form-item>
          <el-form-item label="确认密码" prop="confirm">
            <el-input
              v-model="registerForm.confirm"
              type="password"
              placeholder="再次输入密码"
              show-password
              @keyup.enter="handleRegister"
            />
          </el-form-item>
          <el-button type="primary" class="submit" :loading="loading" @click="handleRegister">注册并登录</el-button>
        </el-form>
      </div>
    </div>
  </div>
</template>

<style scoped>
.auth {
  min-height: 100vh;
  display: grid;
  grid-template-columns: 1.05fr 1fr;
}

.auth-left {
  background: linear-gradient(150deg, #24624a 0%, #2f7d5d 45%, #4aa983 100%);
  color: #fff;
  padding: 64px 60px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 700;
  letter-spacing: 1px;
  margin-bottom: 40px;
}

.brand-mark {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.18);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
}

.auth-left h1 {
  font-size: 34px;
  line-height: 1.35;
  margin: 0 0 18px;
  font-weight: 700;
}

.lead {
  color: rgba(255, 255, 255, 0.82);
  line-height: 1.9;
  font-size: 14px;
  margin: 0 0 28px;
  max-width: 420px;
}

.bullets {
  margin: 0;
  padding-left: 18px;
  color: rgba(255, 255, 255, 0.78);
  font-size: 13px;
  line-height: 2.1;
}

.auth-right {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 24px;
  background: var(--cf-bg);
}

.card {
  width: 100%;
  max-width: 380px;
  background: #fff;
  border-radius: 18px;
  border: 1px solid var(--cf-border);
  box-shadow: 0 12px 32px rgba(31, 45, 58, 0.08);
  padding: 28px 28px 24px;
}

.tabs {
  display: flex;
  gap: 22px;
  margin-bottom: 20px;
  border-bottom: 1px solid var(--cf-border);
}

.tab {
  background: none;
  border: none;
  padding: 8px 2px 12px;
  font-size: 16px;
  color: var(--cf-text-2);
  cursor: pointer;
  position: relative;
  font-weight: 500;
}

.tab.active {
  color: var(--cf-primary);
  font-weight: 700;
}

.tab.active::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  height: 2px;
  background: var(--cf-primary);
  border-radius: 2px;
}

.submit {
  width: 100%;
  margin-top: 6px;
}

.tip {
  margin: 14px 0 0;
  font-size: 12px;
  color: var(--cf-text-3);
  line-height: 1.7;
}

@media (max-width: 900px) {
  .auth {
    grid-template-columns: 1fr;
  }
  .auth-left {
    display: none;
  }
}
</style>
