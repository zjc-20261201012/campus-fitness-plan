<template>
  <div class="page">
    <!-- 顶部横幅 -->
    <section class="hero">
      <div class="hero-text">
        <h1>把「想练」变成「今天练」</h1>
        <p>聚合同学亲测可执行的训练计划，按目标、场地和难度筛选，直接照着练。</p>
        <div class="hero-search">
          <el-input
            v-model="query.keyword"
            size="large"
            placeholder="搜索计划标题、训练部位或标签，如「宿舍」「体测」"
            clearable
            @keyup.enter="handleSearch"
            @clear="handleSearch"
          >
            <template #prefix><el-icon><Search /></el-icon></template>
          </el-input>
          <el-button type="primary" size="large" @click="handleSearch">搜索</el-button>
        </div>
        <div class="hero-tips">
          <span>宿舍徒手</span>
          <span>体测冲刺</span>
          <span>拉伸放松</span>
          <span>增肌三分化</span>
        </div>
      </div>
      <div class="hero-art">
        <div class="ring ring-1"></div>
        <div class="ring ring-2"></div>
        <div class="checkin-card">
          <div class="checkin-head">
            <span>今日训练</span>
            <b>3 / 4 完成</b>
          </div>
          <ul>
            <li class="done">深蹲 4 × 8<span>✓</span></li>
            <li class="done">卧推 4 × 10<span>✓</span></li>
            <li class="done">平板支撑 3 × 40s<span>✓</span></li>
            <li>拉伸放松 10 分钟<span>—</span></li>
          </ul>
        </div>
        <div class="hero-note note-1">每周 3 练</div>
        <div class="hero-note note-2">0 器械也能练</div>
      </div>
    </section>

    <!-- 分类筛选 -->
    <section class="filter-panel panel">
      <div class="category-row">
        <button
          class="category-chip"
          :class="{ active: !query.categoryId }"
          @click="selectCategory(null)"
        >
          全部计划
        </button>
        <button
          v-for="cat in categories"
          :key="cat.id"
          class="category-chip"
          :class="{ active: query.categoryId === cat.id }"
          @click="selectCategory(cat.id)"
        >
          {{ cat.name }}
          <em>{{ cat.plan_count }}</em>
        </button>
      </div>

      <div class="filter-row">
        <div class="filter-left">
          <el-select v-model="query.level" placeholder="难度" clearable style="width: 120px" @change="resetPage">
            <el-option label="初级" value="beginner" />
            <el-option label="中级" value="intermediate" />
            <el-option label="高级" value="advanced" />
          </el-select>
          <el-select v-model="query.sort" style="width: 130px" @change="resetPage">
            <el-option label="最新发布" value="latest" />
            <el-option label="最受欢迎" value="hot" />
          </el-select>
        </div>
        <span class="muted">共 {{ total }} 份计划</span>
      </div>
    </section>

    <!-- 计划列表 -->
    <section v-loading="loading" class="list-section">
      <div v-if="plans.length" class="grid">
        <PlanCard v-for="plan in plans" :key="plan.id" :plan="plan" />
      </div>
      <el-empty v-else-if="!loading" description="没有找到符合条件的计划，换个关键词试试">
        <el-button type="primary" @click="resetFilters">重置筛选</el-button>
      </el-empty>

      <div v-if="total > query.pageSize" class="pagination">
        <el-pagination
          v-model:current-page="query.page"
          background
          layout="prev, pager, next"
          :page-size="query.pageSize"
          :total="total"
          hide-on-single-page
        />
      </div>
    </section>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref, watch } from 'vue';
import PlanCard from '@/components/PlanCard.vue';
import { getPlans } from '@/api/plan';
import { getCategories } from '@/api/category';

const categories = ref([]);
const plans = ref([]);
const total = ref(0);
const loading = ref(false);

const query = reactive({
  page: 1,
  pageSize: 9,
  keyword: '',
  categoryId: null,
  level: '',
  sort: 'latest',
});

async function fetchCategories() {
  categories.value = await getCategories();
}

async function fetchPlans() {
  loading.value = true;
  try {
    const data = await getPlans({ ...query });
    plans.value = data.list || [];
    total.value = data.total || 0;

    // 分页边界：加了筛选条件后总数变少，当前页可能越界，回退到最后一页重新取
    const maxPage = Math.max(1, Math.ceil(total.value / query.pageSize));
    if (query.page > maxPage) {
      query.page = maxPage; // 由 watch 触发重取
    }
  } catch {
    plans.value = [];
    total.value = 0;
  } finally {
    loading.value = false;
  }
}

function handleSearch() {
  query.page = 1;
  fetchPlans();
}

function selectCategory(id) {
  query.categoryId = id;
  query.page = 1;
  fetchPlans();
}

function resetPage() {
  query.page = 1;
  fetchPlans();
}

function resetFilters() {
  query.keyword = '';
  query.categoryId = null;
  query.level = '';
  query.sort = 'latest';
  query.page = 1;
  fetchPlans();
}

watch(
  () => query.page,
  () => fetchPlans()
);

onMounted(() => {
  fetchCategories();
  fetchPlans();
});
</script>

<style scoped>
.hero {
  position: relative;
  display: grid;
  grid-template-columns: 1.35fr 1fr;
  gap: 24px;
  background: linear-gradient(120deg, #0f7a38 0%, #16a34a 55%, #34d399 100%);
  border-radius: 24px;
  padding: 38px 40px;
  color: #fff;
  overflow: hidden;
}

.hero::after {
  content: '';
  position: absolute;
  inset: auto -60px -120px auto;
  width: 320px;
  height: 320px;
  background: rgba(255, 255, 255, 0.08);
  border-radius: 50%;
}

.hero-text {
  position: relative;
  z-index: 1;
}

.hero-text h1 {
  font-size: 30px;
  letter-spacing: 1px;
}

.hero-text p {
  margin-top: 10px;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.85);
  line-height: 1.7;
}

.hero-search {
  margin-top: 22px;
  display: flex;
  gap: 10px;
  max-width: 560px;
}

.hero-search :deep(.el-input__wrapper) {
  border-radius: 12px;
  padding: 4px 12px;
}

.hero-search :deep(.el-button) {
  background: #0b3d20;
  border-color: #0b3d20;
}

.hero-tips {
  margin-top: 16px;
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.85);
}

.hero-tips span {
  background: rgba(255, 255, 255, 0.14);
  padding: 4px 12px;
  border-radius: 20px;
}

.hero-art {
  position: relative;
  display: grid;
  place-items: center;
  min-height: 200px;
}

.checkin-card {
  position: relative;
  z-index: 2;
  width: 240px;
  background: rgba(255, 255, 255, 0.96);
  border-radius: 18px;
  padding: 16px 18px;
  color: #0f172a;
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.18);
  transform: rotate(-2deg);
}

.checkin-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  font-size: 13px;
  font-weight: 700;
}

.checkin-head b {
  font-size: 11px;
  color: var(--cf-green-dark);
  background: #e9f8ee;
  padding: 2px 8px;
  border-radius: 10px;
}

.checkin-card ul {
  list-style: none;
  margin: 12px 0 0;
  padding: 0;
  display: grid;
  gap: 9px;
  font-size: 12.5px;
  color: #475569;
}

.checkin-card li {
  display: flex;
  justify-content: space-between;
  padding-bottom: 7px;
  border-bottom: 1px dashed #e2e8f0;
}

.checkin-card li:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.checkin-card li.done {
  color: #0f7a38;
}

.checkin-card li span {
  font-weight: 700;
}

.ring {
  position: absolute;
  border-radius: 50%;
  border: 1px dashed rgba(255, 255, 255, 0.35);
}

.ring-1 {
  width: 210px;
  height: 210px;
}

.ring-2 {
  width: 290px;
  height: 290px;
  border-style: solid;
  border-color: rgba(255, 255, 255, 0.12);
}

.hero-note {
  position: absolute;
  background: rgba(255, 255, 255, 0.94);
  color: #0f7a38;
  font-size: 12px;
  padding: 6px 12px;
  border-radius: 12px;
  font-weight: 600;
  box-shadow: 0 8px 18px rgba(0, 0, 0, 0.12);
}

.note-1 {
  top: 18px;
  left: 12px;
}

.note-2 {
  bottom: 22px;
  right: 6px;
}

.filter-panel {
  margin-top: 22px;
  padding: 18px 20px;
}

.category-row {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding-bottom: 4px;
}

.category-chip {
  border: 1px solid var(--cf-line);
  background: #fff;
  color: #475569;
  padding: 8px 14px;
  border-radius: 12px;
  cursor: pointer;
  font-size: 13px;
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition: all 0.15s ease;
}

.category-chip:hover {
  border-color: #86efac;
  color: var(--cf-green-dark);
}

.category-chip.active {
  background: var(--cf-green-soft);
  border-color: #86efac;
  color: var(--cf-green-dark);
  font-weight: 600;
}

.category-chip em {
  font-style: normal;
  font-size: 11px;
  color: #94a3b8;
}

.filter-row {
  margin-top: 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.filter-left {
  display: flex;
  gap: 10px;
}

.list-section {
  margin-top: 22px;
  min-height: 220px;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 18px;
}

.pagination {
  margin-top: 28px;
  display: flex;
  justify-content: center;
}

@media (max-width: 900px) {
  .hero {
    grid-template-columns: 1fr;
    padding: 28px 22px;
  }

  .hero-art {
    display: none;
  }

  .hero-text h1 {
    font-size: 24px;
  }
}
</style>
