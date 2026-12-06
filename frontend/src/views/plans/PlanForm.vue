<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { fetchPlanDetail, createPlan, updatePlan } from '@/api/plan'
import { fetchCategories, DIFFICULTY_OPTIONS } from '@/api/category'

const router = useRouter()
const route = useRoute()
const formRef = ref()
const loading = ref(false)
const submitting = ref(false)
const categories = ref([])

const planId = computed(() => (route.name === 'PlanEdit' ? route.params.id : null))
const isEdit = computed(() => Boolean(planId.value))

const form = reactive({
  title: '',
  categoryId: '',
  difficulty: '初级',
  duration: 30,
  goal: '',
  content: '',
})

const rules = {
  title: [
    { required: true, message: '请输入计划标题', trigger: 'blur' },
    { min: 2, max: 50, message: '标题长度为 2–50 字', trigger: 'blur' },
  ],
  categoryId: [{ required: true, message: '请选择运动分类', trigger: 'change' }],
  duration: [{ type: 'number', min: 1, max: 600, message: '时长为 1–600 分钟', trigger: 'blur' }],
  content: [
    { required: true, message: '请填写训练内容', trigger: 'blur' },
    { min: 10, message: '内容不少于 10 个字', trigger: 'blur' },
  ],
}

async function loadCategories() {
  const res = await fetchCategories()
  categories.value = res?.data ?? []
}

async function loadDetail() {
  if (!isEdit.value) return
  loading.value = true
  try {
    const res = await fetchPlanDetail(planId.value)
    const d = res?.data ?? {}
    Object.assign(form, {
      title: d.title || '',
      categoryId: d.categoryId ?? '',
      difficulty: d.difficulty || '初级',
      duration: d.duration || 30,
      goal: d.goal || '',
      content: d.content || '',
    })
  } finally {
    loading.value = false
  }
}

async function handleSubmit() {
  await formRef.value.validate()
  submitting.value = true
  try {
    if (isEdit.value) {
      await updatePlan(planId.value, { ...form })
      ElMessage.success('更新成功')
      router.push('/plans/mine')
    } else {
      await createPlan({ ...form })
      ElMessage.success('发布成功，等待审核')
      router.push('/plans/mine')
    }
  } catch {
    /* 拦截器已提示 */
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  loadCategories()
  loadDetail()
})
</script>

<template>
  <el-card shadow="never" v-loading="loading">
    <h3 class="title">{{ isEdit ? '编辑计划' : '发布新计划' }}</h3>
    <el-form ref="formRef" :model="form" :rules="rules" label-position="top" style="max-width: 640px">
      <el-form-item label="标题" prop="title">
        <el-input v-model="form.title" maxlength="50" placeholder="给计划起个名字" />
      </el-form-item>

      <el-form-item label="运动分类" prop="categoryId">
        <el-select v-model="form.categoryId" placeholder="选择分类" style="width: 100%">
          <el-option v-for="c in categories" :key="c.id" :label="c.name" :value="c.id" />
        </el-select>
      </el-form-item>

      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="难度" prop="difficulty">
            <el-radio-group v-model="form.difficulty">
              <el-radio v-for="d in DIFFICULTY_OPTIONS" :key="d" :value="d">{{ d }}</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="时长（分钟）" prop="duration">
            <el-input-number v-model="form.duration" :min="1" :max="600" :step="5" style="width: 100%" />
          </el-form-item>
        </el-col>
      </el-row>

      <el-form-item label="训练目标" prop="goal">
        <el-input v-model="form.goal" maxlength="100" placeholder="如：减脂、增肌、提升耐力" />
      </el-form-item>

      <el-form-item label="训练内容" prop="content">
        <el-input v-model="form.content" type="textarea" :rows="6" maxlength="1000" show-word-limit placeholder="写明动作、组数、次数、频率等" />
      </el-form-item>

      <el-form-item>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">
          {{ isEdit ? '保存修改' : '提交发布' }}
        </el-button>
        <el-button @click="router.back()">取消</el-button>
      </el-form-item>
    </el-form>
  </el-card>
</template>

<style scoped>
.title {
  margin: 0 0 20px;
}
</style>
