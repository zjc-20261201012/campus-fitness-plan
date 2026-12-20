<template>
  <div class="page">
    <div class="page-head">
      <h1>个人中心</h1>
      <el-button round @click="openPassword">修改密码</el-button>
    </div>

    <div v-loading="loading" class="grid">
      <section class="panel profile-card">
        <el-upload :show-file-list="false" :http-request="handleAvatar" accept="image/jpeg,image/png,image/webp">
          <div class="avatar-wrap">
            <el-avatar :size="88" :src="profile.avatar || ''">{{ displayInitial }}</el-avatar>
            <span class="avatar-mask">更换头像</span>
          </div>
        </el-upload>
        <h2>{{ profile.nickname }}</h2>
        <p class="muted">@{{ profile.username }}</p>
        <el-tag :type="profile.role === 'admin' ? 'warning' : 'success'" effect="light" class="role-tag">
          {{ profile.role === 'admin' ? '管理员' : '普通用户' }}
        </el-tag>

        <div class="mini-stats">
          <div><strong>{{ stats.planCount }}</strong><span>发布计划</span></div>
          <div><strong>{{ stats.likeTotal }}</strong><span>获得点赞</span></div>
          <div><strong>{{ stats.collectCount }}</strong><span>收藏计划</span></div>
        </div>
      </section>

      <section class="panel form-card">
        <h3>基本资料</h3>
        <el-form ref="formRef" :model="form" :rules="rules" label-position="top">
          <el-form-item label="昵称" prop="nickname">
            <el-input v-model="form.nickname" maxlength="16" show-word-limit />
          </el-form-item>
          <el-form-item label="个人简介">
            <el-input
              v-model="form.bio"
              type="textarea"
              :rows="4"
              maxlength="200"
              show-word-limit
              placeholder="介绍一下自己的训练目标，例如：大二减脂中，目标体测 800 米及格"
            />
          </el-form-item>
          <el-form-item label="账号">
            <el-input :model-value="profile.username" disabled />
          </el-form-item>
          <el-button type="primary" :loading="saving" @click="handleSave">保存修改</el-button>
        </el-form>
      </section>
    </div>

    <el-dialog v-model="passwordVisible" title="修改密码" width="420px">
      <el-form ref="passwordFormRef" :model="passwordForm" :rules="passwordRules" label-position="top">
        <el-form-item label="原密码" prop="oldPassword">
          <el-input v-model="passwordForm.oldPassword" type="password" show-password />
        </el-form-item>
        <el-form-item label="新密码" prop="newPassword">
          <el-input v-model="passwordForm.newPassword" type="password" show-password placeholder="6-20 位" />
        </el-form-item>
        <el-form-item label="确认新密码" prop="confirmPassword">
          <el-input v-model="passwordForm.confirmPassword" type="password" show-password />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="passwordVisible = false">取消</el-button>
        <el-button type="primary" :loading="savingPassword" @click="handleChangePassword">确认修改</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { changePassword, getProfile, updateProfile } from '@/api/auth';
import { uploadImage } from '@/api/plan';
import { useUserStore } from '@/stores/user';

const router = useRouter();
const store = useUserStore();

const loading = ref(false);
const saving = ref(false);
const savingPassword = ref(false);
const profile = reactive({ username: '', nickname: '', avatar: '', bio: '', role: 'user' });
const stats = reactive({ planCount: 0, likeTotal: 0, collectCount: 0 });

const form = reactive({ nickname: '', bio: '' });
const formRef = ref();
const rules = {
  nickname: [
    { required: true, message: '请输入昵称', trigger: 'blur' },
    { min: 2, max: 16, message: '昵称长度为 2-16 个字', trigger: 'blur' },
  ],
};

const passwordVisible = ref(false);
const passwordFormRef = ref();
const passwordForm = reactive({ oldPassword: '', newPassword: '', confirmPassword: '' });
const passwordRules = {
  oldPassword: [{ required: true, message: '请输入原密码', trigger: 'blur' }],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, max: 20, message: '新密码长度为 6-20 位', trigger: 'blur' },
  ],
  confirmPassword: [
    { required: true, message: '请再次输入新密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== passwordForm.newPassword) callback(new Error('两次输入的密码不一致'));
        else callback();
      },
      trigger: 'blur',
    },
  ],
};

const displayInitial = computed(() => (profile.nickname || '同').slice(0, 1));

async function loadProfile() {
  loading.value = true;
  try {
    const data = await getProfile();
    Object.assign(profile, data);
    Object.assign(stats, data.stats || {});
    form.nickname = data.nickname;
    form.bio = data.bio || '';
  } finally {
    loading.value = false;
  }
}

async function handleAvatar({ file }) {
  if (file.size > 2 * 1024 * 1024) {
    ElMessage.error('图片大小不能超过 2MB');
    return;
  }
  const data = await uploadImage(file);
  profile.avatar = data.url;
  await updateProfile({ nickname: profile.nickname, avatar: data.url, bio: profile.bio });
  store.updateLocalUser({ avatar: data.url });
  ElMessage.success('头像已更新');
}

async function handleSave() {
  const valid = await formRef.value.validate().catch(() => false);
  if (!valid) return;

  saving.value = true;
  try {
    await updateProfile({ nickname: form.nickname, avatar: profile.avatar, bio: form.bio });
    Object.assign(profile, { nickname: form.nickname, bio: form.bio });
    store.updateLocalUser({ nickname: form.nickname, bio: form.bio });
    ElMessage.success('资料已保存');
  } finally {
    saving.value = false;
  }
}

function openPassword() {
  Object.assign(passwordForm, { oldPassword: '', newPassword: '', confirmPassword: '' });
  passwordVisible.value = true;
}

async function handleChangePassword() {
  const valid = await passwordFormRef.value.validate().catch(() => false);
  if (!valid) return;

  savingPassword.value = true;
  try {
    await changePassword({ oldPassword: passwordForm.oldPassword, newPassword: passwordForm.newPassword });
    ElMessage.success('密码已修改，请重新登录');
    passwordVisible.value = false;
    store.logout();
    router.push('/login');
  } finally {
    savingPassword.value = false;
  }
}

onMounted(loadProfile);
</script>

<style scoped>
.page-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.page-head h1 {
  font-size: 24px;
}

.grid {
  display: grid;
  grid-template-columns: 300px minmax(0, 1fr);
  gap: 18px;
  align-items: start;
}

.profile-card {
  padding: 28px 22px;
  text-align: center;
}

.avatar-wrap {
  position: relative;
  display: inline-block;
  cursor: pointer;
  border-radius: 50%;
  overflow: hidden;
}

.avatar-mask {
  position: absolute;
  inset: auto 0 0 0;
  background: rgba(15, 23, 42, 0.55);
  color: #fff;
  font-size: 12px;
  padding: 4px 0;
  opacity: 0;
  transition: opacity 0.2s;
}

.avatar-wrap:hover .avatar-mask {
  opacity: 1;
}

.profile-card h2 {
  margin-top: 12px;
  font-size: 20px;
}

.profile-card .muted {
  margin-top: 4px;
  font-size: 13px;
}

.role-tag {
  margin-top: 10px;
}

.mini-stats {
  margin-top: 22px;
  padding-top: 18px;
  border-top: 1px dashed var(--cf-line);
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.mini-stats div {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.mini-stats strong {
  font-size: 20px;
  color: var(--cf-green-dark);
}

.mini-stats span {
  font-size: 12px;
  color: var(--cf-gray);
}

.form-card {
  padding: 24px 28px 28px;
}

.form-card h3 {
  font-size: 16px;
  margin-bottom: 16px;
}

@media (max-width: 860px) {
  .grid {
    grid-template-columns: 1fr;
  }
}
</style>
