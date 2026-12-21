<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { fetchCategories, LEVEL_OPTIONS, PLAN_STATUS_MAP } from '@/api/category'
import { createPlan, fetchPlanDetail, updatePlan } from '@/api/plan'

const route = useRoute()
const router = useRouter()

const planId = computed(() => (route.params.id ? Number(route.params.id) : null))
const isEdit = computed(() => Boolean(planId.value))

const formRef = ref()
const categories = ref([])
const loading = ref(false)
const saving = ref(false)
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
})

const rules = {
  title: [
    { required: true, message: '请输入计划标题', trigger: 'blur' },
    { min: 4, max: 40, message: '标题长度为 4~40 个字', trigger: 'blur' },
  ],
  categoryId: [{ required: true, message: '请选择运动分类', trigger: 'change' }],
  content: [
    { required: true, message: '请填写训练内容', trigger: 'blur' },
    { min: 10, message: '训练内容至少 10 个字，写清楚动作与组数', trigger: 'blur' },
  ],
}

const statusText = computed(() => PLAN_STATUS_MAP[currentStatus.value]?.label || '')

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
    })
  } catch (err) {
    router.replace('/my')
  } finally {
    loading.value = false
  }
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
            <el-form-item label="单次时长">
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
          <el-button type="primary" :loading="saving" @click="submit(true)">提交审核</el-button>
          <el-button :loading="saving" @click="submit(false)">保存草稿</el-button>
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
</style>
