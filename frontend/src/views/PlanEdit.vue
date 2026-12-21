<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { fetchCategories, LEVEL_OPTIONS, PLAN_STATUS_MAP } from '@/api/category'
import { createPlan, fetchPlanDetail, updatePlan } from '@/api/plan'
import { uploadImage } from '@/api/upload'

const route = useRoute()
const router = useRouter()

const planId = computed(() => (route.params.id ? Number(route.params.id) : null))
const isEdit = computed(() => Boolean(planId.value))

const formRef = ref()
const categories = ref([])
const loading = ref(false)
const saving = ref(false)
const uploading = ref(false)
const currentStatus = ref('')
const rejectReason = ref('')

const form = reactive({
  title: '',
  categoryId: '',
  level: 'beginner',
  duration: 30,
  frequency: '',
  target: '',
  tags: '',
  content: '',
  cover: '',
})

const rules = {
  title: [
    { required: true, message: '请输入计划标题', trigger: 'blur' },
    { min: 4, max: 40, message: '标题长度为 4~40 个字', trigger: 'blur' },
  ],
  categoryId: [{ required: true, message: '请选择运动分类', trigger: 'change' }],
  duration: [{ required: true, message: '请输入单次时长', trigger: 'blur' }],
  content: [
    { required: true, message: '请填写训练内容', trigger: 'blur' },
    { min: 10, message: '训练内容至少 10 个字，写清楚动作与组数', trigger: 'blur' },
  ],
}

const statusText = computed(() => PLAN_STATUS_MAP[currentStatus.value]?.label || '')
// 待审核 / 已发布 / 已下架 的计划后端不允许直接改，前端同步禁用，避免点了才报错
const lockedStatus = computed(() => ['pending', 'published', 'offline'].includes(currentStatus.value))
const lockedTip = computed(() =>
  lockedStatus.value
    ? `当前计划为「${statusText.value}」状态，${currentStatus.value === 'offline' ? '需要先在「我的计划」重新提交' : '不能在发布页直接修改'}`
    : '',
)

async function loadCategories() {
  const res = await fetchCategories()
  categories.value = res.data || []
}

async function loadDetail() {
  if (!isEdit.value) return
  loading.value = true
  try {
    const res = await fetchPlanDetail(planId.value)
    const plan = res.data || {}
    currentStatus.value = plan.status
    rejectReason.value = plan.reject_reason || ''
    Object.assign(form, {
      title: plan.title || '',
      categoryId: plan.category_id || '',
      level: plan.level || 'beginner',
      duration: plan.duration || 30,
      frequency: plan.frequency || '',
      target: plan.target || '',
      tags: Array.isArray(plan.tags) ? plan.tags.join(',') : plan.tags || '',
      content: plan.content || '',
      cover: plan.cover || '',
    })
  } catch (err) {
    router.replace('/my')
  } finally {
    loading.value = false
  }
}

// 封面上传：先传到后端 /api/upload/image，成功后回填相对地址
async function handleUpload(option) {
  uploading.value = true
  try {
    const res = await uploadImage(option.file)
    form.cover = res.data?.url || ''
    ElMessage.success('封面上传成功')
    option.onSuccess?.(res)
  } catch (err) {
    option.onError?.(err)
  } finally {
    uploading.value = false
  }
}

function removeCover() {
  form.cover = ''
}

async function submit(submitAudit) {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  saving.value = true
  try {
    const payload = {
      ...form,
      categoryId: Number(form.categoryId),
      duration: Number(form.duration),
      tags: form.tags,
      submit: Boolean(submitAudit),
    }

    if (isEdit.value) {
      await updatePlan(planId.value, payload)
      ElMessage.success(submitAudit ? '已提交审核' : '计划已更新')
    } else {
      const res = await createPlan(payload)
      ElMessage.success(submitAudit ? '已提交审核，等待管理员处理' : '草稿已保存')
      // 新建后进入详情，便于确认效果
      if (res.data?.id) {
        router.push(`/plan/${res.data.id}`)
        return
      }
    }
    router.push('/my')
  } catch (err) {
    // 错误提示由拦截器统一处理
  } finally {
    saving.value = false
  }
}

onMounted(async () => {
  await loadCategories()
  await loadDetail()
})
</script>

<template>
  <div class="page" v-loading="loading">
    <div class="page-head">
      <div>
        <h2 class="page-title">{{ isEdit ? '编辑计划' : '发布训练计划' }}</h2>
        <p class="page-sub">
          {{ isEdit ? '草稿与已驳回的计划可以修改，提交后进入待审核。' : '先存草稿或直接提交审核，审核通过后出现在计划广场。' }}
        </p>
      </div>
      <el-tag v-if="isEdit && currentStatus" effect="plain">{{ statusText }}</el-tag>
    </div>

    <el-alert v-if="lockedTip" :title="lockedTip" type="warning" :closable="false" show-icon class="reject-alert" />

    <el-alert
      v-if="rejectReason"
      :title="`驳回原因：${rejectReason}`"
      type="error"
      :closable="false"
      show-icon
      class="reject-alert"
    />

    <div class="panel">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="92px" label-position="right">
        <el-form-item label="计划标题" prop="title">
          <el-input v-model="form.title" maxlength="40" show-word-limit placeholder="例如：宿舍 20 分钟徒手燃脂" />
        </el-form-item>

        <el-row :gutter="16">
          <el-col :md="12" :xs="24">
            <el-form-item label="运动分类" prop="categoryId">
              <el-select v-model="form.categoryId" placeholder="请选择分类" style="width: 100%">
                <el-option v-for="c in categories" :key="c.id" :label="c.name" :value="c.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :md="12" :xs="24">
            <el-form-item label="难度">
              <el-radio-group v-model="form.level">
                <el-radio-button v-for="l in LEVEL_OPTIONS" :key="l.value" :value="l.value">{{ l.label }}</el-radio-button>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :md="8" :xs="24">
            <el-form-item label="单次时长" prop="duration">
              <el-input-number v-model="form.duration" :min="5" :max="180" :step="5" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :md="8" :xs="24">
            <el-form-item label="训练频率">
              <el-input v-model="form.frequency" placeholder="例如：每周 3 次" />
            </el-form-item>
          </el-col>
          <el-col :md="8" :xs="24">
            <el-form-item label="目标部位">
              <el-input v-model="form.target" placeholder="例如：全身 / 核心 / 腿部" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="标签">
          <el-input v-model="form.tags" placeholder="用逗号分隔，最多 6 个，例如：徒手,宿舍,零基础" />
          <div class="form-tip">标签会参与搜索匹配，建议写 2~4 个。</div>
        </el-form-item>

        <el-form-item label="封面图">
          <div class="cover-box">
            <div v-if="form.cover" class="cover-preview">
              <img :src="form.cover" alt="封面预览" />
              <div class="cover-actions">
                <el-button size="small" text type="danger" @click="removeCover">移除</el-button>
              </div>
            </div>
            <el-upload
              v-else
              :show-file-list="false"
              :http-request="handleUpload"
              accept="image/jpeg,image/png,image/webp,image/gif"
            >
              <div class="upload-slot" :class="{ uploading }">
                <el-icon><Plus /></el-icon>
                <span>{{ uploading ? '上传中…' : '上传封面' }}</span>
              </div>
            </el-upload>
            <div class="form-tip">支持 JPG / PNG / WEBP / GIF，单张不超过 2MB。不传则显示默认色块。</div>
          </div>
        </el-form-item>

        <el-form-item label="训练内容" prop="content">
          <el-input
            v-model="form.content"
            type="textarea"
            :rows="8"
            maxlength="2000"
            show-word-limit
            placeholder="按动作写清组数、次数与休息时间，例如：&#10;1. 开合跳 40 秒 × 3 组&#10;2. 深蹲 15 次 × 3 组"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" :loading="saving" :disabled="lockedStatus" @click="submit(true)">提交审核</el-button>
          <el-button :loading="saving" :disabled="lockedStatus" @click="submit(false)">保存草稿</el-button>
          <el-button text @click="router.back()">取消</el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<style scoped>
.reject-alert {
  margin-bottom: 14px;
}

.cover-box {
  width: 100%;
}

.cover-preview {
  position: relative;
  width: 260px;
  height: 146px;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid var(--cf-border);
}

.cover-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.cover-actions {
  position: absolute;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.9);
  border-top-left-radius: 8px;
}

.upload-slot {
  width: 260px;
  height: 146px;
  border: 1px dashed #c9d6de;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: var(--cf-text-3);
  font-size: 13px;
  background: #fbfcfc;
  transition: all 0.16s ease;
}

.upload-slot:hover {
  border-color: var(--cf-primary);
  color: var(--cf-primary);
}

.upload-slot.uploading {
  opacity: 0.7;
}
</style>
