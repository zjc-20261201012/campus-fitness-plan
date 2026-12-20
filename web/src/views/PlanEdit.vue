<template>
  <div class="page">
    <div class="page-head">
      <div>
        <h1>{{ isEdit ? '编辑训练计划' : '发布训练计划' }}</h1>
        <p class="muted">写清楚动作、组数和注意事项，同学才能照着练。</p>
      </div>
      <el-button text @click="$router.back()">取消</el-button>
    </div>

    <el-form
      ref="formRef"
      v-loading="loading"
      :model="form"
      :rules="rules"
      label-position="top"
      class="panel form-card"
    >
      <el-form-item label="计划标题" prop="title">
        <el-input v-model="form.title" maxlength="40" show-word-limit placeholder="例如：宿舍 20 分钟徒手燃脂（无器械）" />
      </el-form-item>

      <div class="row-3">
        <el-form-item label="训练分类" prop="categoryId">
          <el-select v-model="form.categoryId" placeholder="请选择分类" style="width: 100%">
            <el-option v-for="cat in categories" :key="cat.id" :label="cat.name" :value="cat.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="难度" prop="level">
          <el-select v-model="form.level" style="width: 100%">
            <el-option label="初级" value="beginner" />
            <el-option label="中级" value="intermediate" />
            <el-option label="高级" value="advanced" />
          </el-select>
        </el-form-item>
        <el-form-item label="单次时长（分钟）" prop="duration">
          <el-input-number v-model="form.duration" :min="0" :max="600" :step="5" style="width: 100%" />
        </el-form-item>
      </div>

      <div class="row-2">
        <el-form-item label="建议频率" prop="frequency">
          <el-input v-model="form.frequency" maxlength="32" placeholder="例如：每周 3 次 / 隔天 1 次" />
        </el-form-item>
        <el-form-item label="训练部位" prop="target">
          <el-input v-model="form.target" maxlength="64" placeholder="例如：胸/背/腿、核心、全身" />
        </el-form-item>
      </div>

      <el-form-item label="标签" prop="tags">
        <el-input v-model="form.tags" maxlength="60" placeholder="用逗号分隔，最多 6 个，例如：徒手,宿舍,零基础" />
      </el-form-item>

      <el-form-item label="封面图（可选，2MB 以内）">
        <div class="cover-uploader">
          <div v-if="form.cover" class="cover-preview">
            <img :src="form.cover" alt="封面预览" />
            <el-button size="small" text type="danger" @click="form.cover = ''">移除</el-button>
          </div>
          <el-upload
            v-else
            :show-file-list="false"
            :http-request="handleUpload"
            accept="image/jpeg,image/png,image/webp,image/gif"
          >
            <div class="upload-box">
              <el-icon><Plus /></el-icon>
              <span>{{ uploading ? '上传中...' : '上传封面' }}</span>
            </div>
          </el-upload>
          <p class="upload-tip muted">不传封面会使用分类默认配色，不影响发布。</p>
        </div>
      </el-form-item>

      <el-form-item label="训练内容" prop="content">
        <el-input
          v-model="form.content"
          type="textarea"
          :rows="12"
          maxlength="5000"
          show-word-limit
          placeholder="按动作逐条写清楚，例如：&#10;1. 开合跳 40 秒 × 3 组&#10;2. 深蹲 15 次 × 3 组&#10;3. 平板支撑 40 秒 × 3 组&#10;组间休息 30 秒，膝盖不适请降低幅度。"
        />
      </el-form-item>

      <div class="form-actions">
        <el-button size="large" round :loading="saving" @click="handleSave(false)">保存草稿</el-button>
        <el-button type="primary" size="large" round :loading="saving" @click="handleSave(true)">
          提交审核
        </el-button>
        <span class="muted tip">提交后由管理员审核，通过后展示在计划广场。</span>
      </div>
    </el-form>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { createPlan, getPlanDetail, updatePlan, uploadImage } from '@/api/plan';
import { getCategories } from '@/api/category';

const route = useRoute();
const router = useRouter();

const isEdit = computed(() => Boolean(route.params.id));
const formRef = ref();
const loading = ref(false);
const saving = ref(false);
const uploading = ref(false);
const categories = ref([]);

const form = reactive({
  title: '',
  categoryId: null,
  level: 'beginner',
  duration: 30,
  frequency: '',
  target: '',
  tags: '',
  content: '',
  cover: '',
});

const rules = {
  title: [
    { required: true, message: '请填写计划标题', trigger: 'blur' },
    { min: 4, max: 40, message: '标题长度为 4-40 个字', trigger: 'blur' },
  ],
  categoryId: [{ required: true, message: '请选择训练分类', trigger: 'change' }],
  level: [{ required: true, message: '请选择难度', trigger: 'change' }],
  duration: [{ required: true, message: '请填写单次时长', trigger: 'blur' }],
  content: [
    { required: true, message: '请填写训练内容', trigger: 'blur' },
    { min: 10, max: 5000, message: '训练内容需为 10-5000 字', trigger: 'blur' },
  ],
};

async function handleUpload({ file }) {
  if (file.size > 2 * 1024 * 1024) {
    ElMessage.error('图片大小不能超过 2MB');
    return;
  }
  uploading.value = true;
  try {
    const data = await uploadImage(file);
    form.cover = data.url;
    ElMessage.success('封面上传成功');
  } finally {
    uploading.value = false;
  }
}

async function loadDetail() {
  loading.value = true;
  try {
    const data = await getPlanDetail(route.params.id);
    if (!['draft', 'rejected'].includes(data.status)) {
      ElMessage.warning('该计划当前状态不可编辑');
      router.replace(`/plans/${data.id}`);
      return;
    }
    Object.assign(form, {
      title: data.title,
      categoryId: data.category_id,
      level: data.level,
      duration: data.duration,
      frequency: data.frequency || '',
      target: data.target || '',
      tags: (data.tags || []).join(','),
      content: data.content,
      cover: data.cover || '',
    });
  } finally {
    loading.value = false;
  }
}

async function handleSave(submit) {
  const valid = await formRef.value.validate().catch(() => false);
  if (!valid) return;

  saving.value = true;
  try {
    const payload = { ...form, submit };
    if (isEdit.value) {
      await updatePlan(route.params.id, payload);
    } else {
      await createPlan(payload);
    }
    ElMessage.success(submit ? '已提交审核，请等待管理员处理' : '草稿已保存');
    router.push('/my');
  } finally {
    saving.value = false;
  }
}

onMounted(async () => {
  categories.value = await getCategories();
  if (isEdit.value) await loadDetail();
});
</script>

<style scoped>
.page-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
}

.page-head h1 {
  font-size: 24px;
}

.page-head p {
  margin-top: 6px;
  font-size: 13px;
}

.form-card {
  padding: 26px 30px 30px;
}

.row-3 {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.row-2 {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.cover-uploader {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.cover-preview {
  display: flex;
  align-items: center;
  gap: 12px;
}

.cover-preview img {
  width: 180px;
  height: 110px;
  object-fit: cover;
  border-radius: 12px;
  border: 1px solid var(--cf-line);
}

.upload-box {
  width: 180px;
  height: 110px;
  border: 1px dashed #cbd5e1;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  color: var(--cf-gray);
  font-size: 13px;
  background: #fafcfb;
  cursor: pointer;
}

.upload-box:hover {
  border-color: var(--cf-green);
  color: var(--cf-green-dark);
}

.upload-tip {
  font-size: 12px;
}

.form-actions {
  margin-top: 8px;
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.tip {
  font-size: 12px;
}

@media (max-width: 860px) {
  .row-3,
  .row-2 {
    grid-template-columns: 1fr;
    gap: 0;
  }

  .form-card {
    padding: 18px;
  }
}
</style>
