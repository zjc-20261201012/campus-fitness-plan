<template>
  <div class="auth-page">
    <div class="auth-panel">
      <!-- 左侧品牌介绍 -->
      <aside class="auth-aside">
        <router-link to="/" class="brand">
          <span class="brand-logo">练</span>
          <span>校园练 CampusFit</span>
        </router-link>
        <div class="aside-body">
          <h1>同学，今天练什么？</h1>
          <p>这里有同学真实在练的计划：宿舍徒手、体测冲刺、增肌三分化……<br />照着做，不再对着器械区发呆。</p>
          <ul>
            <li>✅ 按目标 / 场地 / 难度筛选</li>
            <li>✅ 收藏计划，随时开练</li>
            <li>✅ 发布你的计划，帮到更多人</li>
          </ul>
        </div>
        <p class="aside-footer">《Web 前端开发技术》课程作品</p>
      </aside>

      <!-- 右侧表单 -->
      <section class="auth-form">
        <div class="form-head">
          <h2>{{ tab === 'login' ? '欢迎回来' : '加入校园练' }}</h2>
          <p>{{ tab === 'login' ? '登录后可以发布计划、点赞收藏' : '注册一个账号，开始分享你的训练计划' }}</p>
        </div>

        <el-tabs v-model="tab" class="tabs">
          <el-tab-pane label="登录" name="login">
            <el-form
              ref="loginFormRef"
              :model="loginForm"
              :rules="loginRules"
              label-position="top"
              size="large"
              @submit.prevent="handleLogin"
            >
              <el-form-item label="账号" prop="username">
                <el-input v-model="loginForm.username" placeholder="请输入账号" clearable>
                  <template #prefix><el-icon><User /></el-icon></template>
                </el-input>
              </el-form-item>
              <el-form-item label="密码" prop="password">
                <el-input
                  v-model="loginForm.password"
                  type="password"
                  placeholder="请输入密码"
                  show-password
                  @keyup.enter="handleLogin"
                >
                  <template #prefix><el-icon><Lock /></el-icon></template>
                </el-input>
              </el-form-item>
              <el-button type="primary" class="submit" :loading="loading" @click="handleLogin">
                登录
              </el-button>
            </el-form>

            <div class="demo-accounts">
              <p>演示账号（密码均为 123456）</p>
              <div class="demo-btns">
                <el-button size="small" plain @click="fillDemo('admin')">管理员 admin</el-button>
                <el-button size="small" plain @click="fillDemo('linxiaoyu')">普通用户 linxiaoyu</el-button>
              </div>
            </div>
          </el-tab-pane>

          <el-tab-pane label="注册" name="register">
            <el-form
              ref="registerFormRef"
              :model="registerForm"
              :rules="registerRules"
              label-position="top"
              size="large"
              @submit.prevent="handleRegister"
            >
              <el-form-item label="账号" prop="username">
                <el-input v-model="registerForm.username" placeholder="3-20 位字母、数字或下划线" clearable />
              </el-form-item>
              <el-form-item label="昵称" prop="nickname">
                <el-input v-model="registerForm.nickname" placeholder="在平台上展示的名字" clearable />
              </el-form-item>
              <el-form-item label="密码" prop="password">
                <el-input v-model="registerForm.password" type="password" placeholder="6-20 位" show-password />
              </el-form-item>
              <el-form-item label="确认密码" prop="confirmPassword">
                <el-input
                  v-model="registerForm.confirmPassword"
                  type="password"
                  placeholder="请再次输入密码"
                  show-password
                  @keyup.enter="handleRegister"
                />
              </el-form-item>
              <el-button type="primary" class="submit" :loading="loading" @click="handleRegister">
                注册并登录
              </el-button>
            </el-form>
          </el-tab-pane>
        </el-tabs>
      </section>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { useUserStore } from '@/stores/user';

const router = useRouter();
const route = useRoute();
const store = useUserStore();

const tab = ref('login');
const loading = ref(false);
const loginFormRef = ref();
const registerFormRef = ref();

const loginForm = reactive({ username: '', password: '' });
const registerForm = reactive({ username: '', nickname: '', password: '', confirmPassword: '' });

const loginRules = {
  username: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
};

const registerRules = {
  username: [
    { required: true, message: '请输入账号', trigger: 'blur' },
    { pattern: /^[a-zA-Z0-9_]{3,20}$/, message: '3-20 位字母、数字或下划线', trigger: 'blur' },
  ],
  nickname: [
    { required: true, message: '请输入昵称', trigger: 'blur' },
    { min: 2, max: 16, message: '昵称长度为 2-16 个字', trigger: 'blur' },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度为 6-20 位', trigger: 'blur' },
  ],
  confirmPassword: [
    { required: true, message: '请再次输入密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== registerForm.password) callback(new Error('两次输入的密码不一致'));
        else callback();
      },
      trigger: 'blur',
    },
  ],
};

function fillDemo(username) {
  loginForm.username = username;
  loginForm.password = '123456';
  tab.value = 'login';
}

function redirectAfterLogin() {
  const redirect = route.query.redirect;
  router.replace(typeof redirect === 'string' ? redirect : '/');
}

async function handleLogin() {
  const valid = await loginFormRef.value.validate().catch(() => false);
  if (!valid) return;

  loading.value = true;
  try {
    await store.login({ ...loginForm });
    ElMessage.success(`欢迎回来，${store.displayName}`);
    redirectAfterLogin();
  } catch (err) {
    ElMessage.error(err.response?.data?.message || err.message || '登录失败');
  } finally {
    loading.value = false;
  }
}

async function handleRegister() {
  const valid = await registerFormRef.value.validate().catch(() => false);
  if (!valid) return;

  loading.value = true;
  try {
    await store.register({
      username: registerForm.username,
      nickname: registerForm.nickname,
      password: registerForm.password,
    });
    ElMessage.success('注册成功，已自动登录');
    redirectAfterLogin();
  } catch (err) {
    ElMessage.error(err.response?.data?.message || err.message || '注册失败');
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.auth-page {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 32px 20px;
  background:
    radial-gradient(1200px 600px at 10% -10%, #dcfce7 0%, transparent 60%),
    radial-gradient(800px 400px at 110% 110%, #dbeafe 0%, transparent 55%),
    var(--cf-bg);
}

.auth-panel {
  width: min(1040px, 100%);
  min-height: 600px;
  display: grid;
  grid-template-columns: 1.1fr 1fr;
  background: #fff;
  border-radius: 26px;
  overflow: hidden;
  box-shadow: 0 30px 70px rgba(15, 122, 56, 0.14);
}

.auth-aside {
  background: linear-gradient(150deg, #0b3d20 0%, #0f7a38 55%, #22c55e 100%);
  color: #fff;
  padding: 34px 38px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-weight: 700;
  letter-spacing: 1px;
}

.brand-logo {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.16);
  display: grid;
  place-items: center;
  font-size: 20px;
  font-weight: 700;
}

.aside-body h1 {
  font-size: 30px;
  line-height: 1.35;
  letter-spacing: 1px;
}

.aside-body p {
  margin-top: 14px;
  font-size: 14px;
  line-height: 1.9;
  color: rgba(255, 255, 255, 0.82);
}

.aside-body ul {
  margin-top: 26px;
  padding: 0;
  list-style: none;
  display: grid;
  gap: 12px;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.92);
}

.aside-footer {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.55);
}

.auth-form {
  padding: 40px 44px;
}

.form-head h2 {
  font-size: 24px;
}

.form-head p {
  margin-top: 8px;
  font-size: 13px;
  color: var(--cf-gray);
}

.tabs {
  margin-top: 18px;
}

.submit {
  width: 100%;
  margin-top: 6px;
  height: 44px;
  border-radius: 12px;
  font-size: 15px;
}

.demo-accounts {
  margin-top: 22px;
  padding: 14px 16px;
  background: #f8fafc;
  border: 1px dashed var(--cf-line);
  border-radius: 12px;
}

.demo-accounts p {
  font-size: 12px;
  color: var(--cf-gray);
}

.demo-btns {
  margin-top: 8px;
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

@media (max-width: 860px) {
  .auth-panel {
    grid-template-columns: 1fr;
    min-height: auto;
  }

  .auth-aside {
    display: none;
  }

  .auth-form {
    padding: 30px 22px;
  }
}
</style>
