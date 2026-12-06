<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { fetchMyPlans, deletePlan, changePlanStatus } from '@/api/plan'
import { fetchCategories, PLAN_STATUS_MAP } from '@/api/category'

const router = useRouter()
const loading = ref(false)
const categories = ref([])
const records = ref([])
const total = ref(0)

const query = reactive({ page: 1, pageSize: 10, status: '' })

const categoryName = computed(() => (id) => {
  const c = categories.value.find((item) => item.id === id)
  return c ? c.name : '未分类'
})
const statusTag = (status) => PLAN_STATUS_MAP[status] || { label: status, type: 'info' }

async function loadCategories() {
  const res = await fetchCategories()
  categories.value = res?.data ?? []
}

async function loadList() {
  loading.value = true
  try {
    const res = await fetchMyPlans({ ...query })
    const data = res?.data ?? { records: [], total: 0 }
    records.value = data.records || []
    total.value = data.total || 0
  } catch {
    records.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

function handlePageChange(page) {
  query.page = page
  loadList()
}

function goEdit(row) {
  router.push(`/plans/${row.id}/edit`)
}

function goDetail(row) {
  router.push(`/plans/${row.id}`)
}

async function handleDelete(row) {
  await ElMessageBox.confirm(`确定删除计划「${row.title}」吗？`, '删除确认', { type: 'warning' })
  await deletePlan(row.id)
  ElMessage.success('删除成功')
  loadList()
}

// 草稿可重新提交审核（draft -> pending）
async function resubmit(row) {
  await changePlanStatus(row.id, 'pending')
  ElMessage.success('已提交审核')
  loadList()
}

onMounted(() => {
  loadCategories()
  loadList()
})
</script>

<template>
  <el-card shadow="never">
    <div class="header">
      <h3 class="title">我的发布</h3>
      <el-button type="success" @click="router.push('/plans/new')">发布新计划</el-button>
    </div>

    <el-table v-loading="loading" :data="records" stripe>
      <el-table-column label="标题" min-width="220" show-overflow-tooltip>
        <template #default="{ row }">
          <el-link type="primary" @click="goDetail(row)">{{ row.title }}</el-link>
        </template>
      </el-table-column>
      <el-table-column label="分类" width="110">
        <template #default="{ row }">{{ categoryName(row.categoryId) }}</template>
      </el-table-column>
      <el-table-column label="难度" width="90" prop="difficulty" />
      <el-table-column label="时长(分)" width="90" prop="duration" />
      <el-table-column label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="statusTag(row.status).type">{{ statusTag(row.status).label }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="发布时间" width="170" prop="createdAt" />
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" size="small" @click="goDetail(row)">查看</el-button>
          <el-button link type="primary" size="small" @click="goEdit(row)">编辑</el-button>
          <el-button v-if="row.status === 'draft'" link type="warning" size="small" @click="resubmit(row)">提交审核</el-button>
          <el-button link type="danger" size="small" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-pagination
      class="pagination"
      background
      layout="total, prev, pager, next"
      :total="total"
      :current-page="query.page"
      :page-size="query.pageSize"
      @current-change="handlePageChange"
    />
  </el-card>
</template>

<style scoped>
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}
.title {
  margin: 0;
}
.pagination {
  margin-top: 16px;
  justify-content: flex-end;
}
</style>
