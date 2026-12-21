<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { fetchCategories, LEVEL_OPTIONS } from '@/api/category'
import { fetchPlans } from '@/api/plan'
import PlanCard from '@/components/PlanCard.vue'

const router = useRouter()

const categories = ref([])
const plans = ref([])
const total = ref(0)
const loading = ref(false)

const query = reactive({
  page: 1,
  pageSize: 9,
  keyword: '',
  categoryId: '',
  level: '',
  sort: 'latest',
})

async function loadCategories() {
  try {
    const res = await fetchCategories()
    categories.value = res.data || []
  } catch (err) {
    categories.value = []
  }
}

async function loadPlans() {
  loading.value = true
  try {
    const res = await fetchPlans({ ...query })
    const data = res.data || {}
    total.value = data.total || 0

    // 分页边界：加了筛选条件后总数变少，当前页可能越界，回退到最后一页重取
    const maxPage = Math.max(1, Math.ceil(total.value / query.pageSize))
    if (query.page > maxPage) {
      query.page = maxPage
      loading.value = false
      return loadPlans()
    }

    plans.value = data.list || []
  } catch (err) {
    plans.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

// 任一筛选条件变化都回到第一页
function applyFilter() {
  query.page = 1
  loadPlans()
}

function resetFilter() {
  query.keyword = ''
  query.categoryId = ''
  query.level = ''
  query.sort = 'latest'
  query.page = 1
  loadPlans()
}

function changePage(page) {
  query.page = page
  loadPlans()
}

function openPlan(plan) {
  router.push(`/plan/${plan.id}`)
}

onMounted(async () => {
  await loadCategories()
  await loadPlans()
})
</script>

<template>
  <div class="page">
    <section class="hero">
      <div class="hero-text">
        <h1>找人带你练，或者带别人练</h1>
        <p>校园健身计划广场 · 已有 {{ total }} 份公开计划，按分类和难度挑一份开始。</p>
      </div>
      <el-button type="primary" size="large" @click="router.push('/publish')">发布我的计划</el-button>
    </section>

    <div class="filter-bar">
      <el-select v-model="query.categoryId" placeholder="全部分类" clearable style="width: 150px" @change="applyFilter">
        <el-option v-for="c in categories" :key="c.id" :label="`${c.name}（${c.plan_count}）`" :value="c.id" />
      </el-select>

      <el-select v-model="query.level" placeholder="全部难度" clearable style="width: 130px" @change="applyFilter">
        <el-option v-for="l in LEVEL_OPTIONS" :key="l.value" :label="l.label" :value="l.value" />
      </el-select>

      <el-select v-model="query.sort" style="width: 130px" @change="applyFilter">
        <el-option label="最新发布" value="latest" />
        <el-option label="最热门" value="hot" />
      </el-select>

      <div class="spacer" />

      <el-input
        v-model="query.keyword"
        placeholder="搜索标题 / 标签 / 目标部位"
        clearable
        style="width: 260px"
        @keyup.enter="applyFilter"
        @clear="applyFilter"
      >
        <template #append>
          <el-button @click="applyFilter">搜索</el-button>
        </template>
      </el-input>

      <el-button text @click="resetFilter">重置</el-button>
    </div>

    <div v-loading="loading" class="grid-wrap">
      <div v-if="plans.length" class="grid">
        <PlanCard v-for="p in plans" :key="p.id" :plan="p" @open="openPlan" />
      </div>
      <div v-else-if="!loading" class="empty">
        <p>没有找到符合条件的计划</p>
        <el-button text type="primary" @click="resetFilter">清空筛选条件</el-button>
      </div>
    </div>

    <div v-if="total > query.pageSize" class="pager">
      <el-pagination
        background
        layout="prev, pager, next, total"
        :total="total"
        :page-size="query.pageSize"
        :current-page="query.page"
        @current-change="changePage"
      />
    </div>
  </div>
</template>

<style scoped>
.hero {
  background: linear-gradient(120deg, #24624a 0%, #2f7d5d 60%, #4aa983 100%);
  border-radius: 18px;
  color: #fff;
  padding: 30px 32px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 22px;
}

.hero h1 {
  margin: 0 0 8px;
  font-size: 24px;
  letter-spacing: 0.4px;
}

.hero p {
  margin: 0;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.82);
}

.grid-wrap {
  min-height: 240px;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(258px, 1fr));
  gap: 16px;
}

@media (max-width: 720px) {
  .hero {
    flex-direction: column;
    align-items: flex-start;
  }
  .filter-bar {
    gap: 8px;
  }
}
</style>
