<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { fetchPlans, deletePlan } from '@/api/plan'
import { fetchCategories, PLAN_STATUS_MAP } from '@/api/category'

const router = useRouter()

const loading = ref(false)
const categories = ref([])
const records = ref([])
const total = ref(0)

const query = reactive({
  page: 1,
  pageSize: 10,
  categoryId: '',
  keyword: '',
  status: '',
})

const categoryName = computed(() => (id) => {
  const c = categories.value.find((item) => item.id === id)
  return c ? c.name : '未分类'
})

const statusTag = (status) => PLAN_STATUS_MAP[status] || { label: status, type: 'info' }

async function loadCategories() {
  try {
    const res = await fetchCategories()
    categories.value = res?.data ?? []
  } catch {
    /* 拦截器已提示 */
  }
}

async function loadList() {
  loading.value = true
  try {
    const res = await fetchPlans({ ...query })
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

function handleSearch() {
  query.page = 1
  loadList()
}

function handleReset() {
  query.categoryId = ''
  query.keyword = ''
  query.status = ''
  handleSearch()
}

function handlePageChange(page) {
  query.page = page
  loadList()
}

function handleSizeChange(size) {
  query.pageSize = size
  query.page = 1
  loadList()
}

function goDetail(row) {
  router.push(`/plans/${row.id}`)
}

function goEdit(row) {
  router.push(`/plans/${row.id}/edit`)
}

async function handleDelete(row) {
  await ElMessageBox.confirm(`确定删除计划「${row.title}」吗？`, '删除确认', {
    type: 'warning',
    confirmButtonText: '删除',
    cancelButtonText: '取消',
  })
  await deletePlan(row.id)
  ElMessage.success('删除成功')
  loadList()
}

onMounted(() => {
  loadCategories()
  loadList()
})
</script>

<template>
  <div class="plan-list">
    <el-card shadow="never">
      <div class="toolbar">
        <el-select v-model="query.categoryId" placeholder="全部分类" clearable style="width: 160px" @change="handleSearch">
          <el-option v-for="c in categories" :key="c.id" :label="c.name" :value="c.id" />
        </el-select>
        <el-select v-model="query.status" placeholder="全部状态" clearable style="width: 140px" @change="handleSearch">
          <el-option v-for="(v, k) in PLAN_STATUS_MAP" :key="k" :label="v.label" :value="k" />
        </el-select>
        <el-input
          v-model="query.keyword"
          placeholder="搜索标题 / 内容 / 目标"
          clearable
          style="width: 240px"
          @keyup.enter="handleSearch"
          @clear="handleSearch"
        />
        <el-button type="primary" @click="handleSearch">搜索</el-button>
        <el-button @click="handleReset">重置</el-button>
        <div class="spacer" />
        <el-button type="success" @click="router.push('/plans/new')">发布计划</el-button>
      </div>

      <el-table v-loading="loading" :data="records" stripe>
        <el-table-column label="标题" prop="title" min-width="220" show-overflow-tooltip>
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
        <el-table-column label="作者" width="120" prop="authorName" />
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="goDetail(row)">查看</el-button>
            <el-button link type="primary" size="small" @click="goEdit(row)">编辑</el-button>
            <el-button link type="danger" size="small" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        class="pagination"
        background
        layout="total, sizes, prev, pager, next"
        :total="total"
        :current-page="query.page"
        :page-size="query.pageSize"
        :page-sizes="[10, 20, 50]"
        @current-change="handlePageChange"
        @size-change="handleSizeChange"
      />
    </el-card>
  </div>
</template>

<style scoped>
.toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
  margin-bottom: 16px;
}
.spacer {
  flex: 1;
}
.pagination {
  margin-top: 16px;
  justify-content: flex-end;
}
</style>
