<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { fetchPlanDetail } from '@/api/plan'
import { fetchCategories, PLAN_STATUS_MAP } from '@/api/category'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()
const loading = ref(false)
const detail = ref(null)
const categories = ref([])

const categoryName = computed(() => {
  if (!detail.value) return ''
  const c = categories.value.find((item) => item.id === detail.value.categoryId)
  return c ? c.name : '未分类'
})

const statusTag = computed(() => {
  if (!detail.value) return { label: '', type: 'info' }
  return PLAN_STATUS_MAP[detail.value.status] || { label: detail.value.status, type: 'info' }
})

const canEdit = computed(() => {
  if (!detail.value) return false
  return detail.value.authorId === userStore.user?.id || userStore.isAdmin
})

async function load() {
  loading.value = true
  try {
    const [detailRes, catRes] = await Promise.all([
      fetchPlanDetail(route.params.id),
      fetchCategories(),
    ])
    detail.value = detailRes?.data ?? null
    categories.value = catRes?.data ?? []
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<template>
  <el-card v-loading="loading" shadow="never" v-if="detail">
    <el-page-header @back="router.back()" class="back">
      <template #content>
        <span class="title">{{ detail.title }}</span>
      </template>
    </el-page-header>

    <div class="meta">
      <el-tag :type="statusTag.type">{{ statusTag.label }}</el-tag>
      <el-tag effect="plain">{{ categoryName }}</el-tag>
      <el-tag effect="plain">难度：{{ detail.difficulty }}</el-tag>
      <el-tag effect="plain">时长：{{ detail.duration }} 分钟</el-tag>
      <span class="author">作者：{{ detail.authorName }}</span>
    </div>

    <el-divider />

    <div class="goal" v-if="detail.goal">
      <strong>训练目标：</strong>{{ detail.goal }}
    </div>

    <div class="content">
      <strong>训练内容：</strong>
      <p>{{ detail.content }}</p>
    </div>

    <div class="footer" v-if="canEdit">
      <el-button type="primary" @click="router.push(`/plans/${detail.id}/edit`)">编辑</el-button>
    </div>
  </el-card>
</template>

<style scoped>
.back {
  margin-bottom: 20px;
}
.title {
  font-size: 20px;
  font-weight: 600;
}
.meta {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}
.author {
  margin-left: 8px;
  color: #606266;
}
.goal,
.content {
  margin: 12px 0;
}
.content p {
  white-space: pre-wrap;
  line-height: 1.8;
}
.footer {
  margin-top: 24px;
}
</style>
