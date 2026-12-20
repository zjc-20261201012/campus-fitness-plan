<template>
  <div class="page">
    <div class="page-head">
      <div>
        <h1>数据看板</h1>
        <p class="muted">基于平台真实业务数据统计，数据每次进入页面实时刷新。</p>
      </div>
      <el-button round :loading="loading" @click="loadAll">
        <el-icon><Refresh /></el-icon> 刷新数据
      </el-button>
    </div>

    <section class="stat-grid">
      <div class="panel stat-card">
        <span class="stat-icon green"><el-icon><Document /></el-icon></span>
        <div>
          <p class="stat-label">已发布计划</p>
          <strong>{{ overview.totalPlans }}</strong>
        </div>
      </div>
      <div class="panel stat-card">
        <span class="stat-icon blue"><el-icon><User /></el-icon></span>
        <div>
          <p class="stat-label">注册用户</p>
          <strong>{{ overview.totalUsers }}</strong>
        </div>
      </div>
      <div class="panel stat-card">
        <span class="stat-icon orange"><el-icon><Pointer /></el-icon></span>
        <div>
          <p class="stat-label">累计点赞</p>
          <strong>{{ overview.totalLikes }}</strong>
        </div>
      </div>
      <div class="panel stat-card">
        <span class="stat-icon purple"><el-icon><Clock /></el-icon></span>
        <div>
          <p class="stat-label">待审核计划</p>
          <strong>{{ overview.pendingPlans }}</strong>
        </div>
      </div>
    </section>

    <section class="chart-grid">
      <div class="panel chart-card wide">
        <div class="chart-head">
          <h3>近 7 天新增趋势</h3>
          <span class="muted">计划发布量 / 用户注册量</span>
        </div>
        <div ref="trendRef" class="chart" v-loading="loading"></div>
      </div>

      <div class="panel chart-card">
        <div class="chart-head">
          <h3>分类计划分布</h3>
          <span class="muted">已发布计划</span>
        </div>
        <div ref="categoryRef" class="chart" v-loading="loading"></div>
      </div>

      <div class="panel chart-card">
        <div class="chart-head">
          <h3>计划状态占比</h3>
          <span class="muted">全部计划</span>
        </div>
        <div ref="statusRef" class="chart" v-loading="loading"></div>
      </div>

      <div class="panel chart-card wide">
        <div class="chart-head">
          <h3>热门计划 TOP 5</h3>
          <span class="muted">按点赞数排序</span>
        </div>
        <div ref="topRef" class="chart" v-loading="loading"></div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue';
import * as echarts from 'echarts';
import { getCharts, getOverview } from '@/api/admin';

const loading = ref(false);
const overview = reactive({
  totalPlans: 0,
  totalUsers: 0,
  totalLikes: 0,
  totalCollects: 0,
  pendingPlans: 0,
});

const trendRef = ref();
const categoryRef = ref();
const statusRef = ref();
const topRef = ref();
const charts = [];
const GREEN = '#16a34a';

const baseText = { fontFamily: 'PingFang SC, Microsoft YaHei, sans-serif', color: '#334155' };

function createChart(el, option) {
  const instance = echarts.init(el);
  instance.setOption(option);
  charts.push(instance);
  return instance;
}

function renderTrend(data) {
  createChart(trendRef.value, {
    tooltip: { trigger: 'axis' },
    legend: { data: ['新增计划', '新增用户'], right: 0, textStyle: baseText },
    grid: { left: 36, right: 16, top: 42, bottom: 26 },
    xAxis: {
      type: 'category',
      data: data.days,
      axisLine: { lineStyle: { color: '#e2e8f0' } },
      axisLabel: { color: '#64748b' },
    },
    yAxis: {
      type: 'value',
      minInterval: 1,
      splitLine: { lineStyle: { color: '#f1f5f9' } },
      axisLabel: { color: '#64748b' },
    },
    series: [
      {
        name: '新增计划',
        type: 'line',
        smooth: true,
        data: data.plans,
        symbolSize: 7,
        lineStyle: { width: 3, color: GREEN },
        itemStyle: { color: GREEN },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(22,163,74,0.28)' },
            { offset: 1, color: 'rgba(22,163,74,0.02)' },
          ]),
        },
      },
      {
        name: '新增用户',
        type: 'line',
        smooth: true,
        data: data.users,
        symbolSize: 7,
        lineStyle: { width: 3, color: '#f97316' },
        itemStyle: { color: '#f97316' },
      },
    ],
  });
}

function renderCategory(data) {
  const sorted = [...data].sort((a, b) => a.value - b.value);
  createChart(categoryRef.value, {
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: 78, right: 24, top: 16, bottom: 24 },
    xAxis: {
      type: 'value',
      minInterval: 1,
      splitLine: { lineStyle: { color: '#f1f5f9' } },
      axisLabel: { color: '#64748b' },
    },
    yAxis: {
      type: 'category',
      data: sorted.map((i) => i.name),
      axisLine: { lineStyle: { color: '#e2e8f0' } },
      axisLabel: { color: '#475569' },
    },
    series: [
      {
        type: 'bar',
        data: sorted.map((i) => i.value),
        barWidth: 14,
        itemStyle: { color: '#34d399', borderRadius: [0, 8, 8, 0] },
        label: { show: true, position: 'right', color: '#0f7a38' },
      },
    ],
  });
}

function renderStatus(data) {
  createChart(statusRef.value, {
    tooltip: { trigger: 'item', formatter: '{b}：{c} 个（{d}%）' },
    legend: { bottom: 0, itemWidth: 10, itemHeight: 10, textStyle: { ...baseText, fontSize: 12 } },
    color: ['#94a3b8', '#f59e0b', '#16a34a', '#ef4444', '#64748b'],
    series: [
      {
        type: 'pie',
        radius: ['46%', '68%'],
        center: ['50%', '44%'],
        avoidLabelOverlap: true,
        itemStyle: { borderColor: '#fff', borderWidth: 3, borderRadius: 6 },
        label: { formatter: '{b}\n{c}', color: '#475569', fontSize: 11 },
        data,
      },
    ],
  });
}

function renderTop(data) {
  const titles = data.map((i) => (i.title.length > 11 ? `${i.title.slice(0, 11)}…` : i.title));
  createChart(topRef.value, {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: (params) => {
        const index = params[0].dataIndex;
        const full = data[index];
        return `${full.title}<br/>点赞：${full.likes}<br/>收藏：${full.collects}<br/>浏览：${full.views}`;
      },
    },
    legend: { data: ['点赞', '收藏'], right: 0, top: 0, textStyle: baseText },
    grid: { left: 132, right: 30, top: 34, bottom: 24 },
    xAxis: {
      type: 'value',
      minInterval: 1,
      splitLine: { lineStyle: { color: '#f1f5f9' } },
      axisLabel: { color: '#64748b' },
    },
    yAxis: {
      type: 'category',
      data: titles,
      inverse: true,
      axisLine: { lineStyle: { color: '#e2e8f0' } },
      axisLabel: { color: '#475569', fontSize: 11, width: 118, overflow: 'truncate' },
    },
    series: [
      {
        name: '点赞',
        type: 'bar',
        data: data.map((i) => i.likes),
        barWidth: 13,
        itemStyle: { color: '#16a34a', borderRadius: [0, 8, 8, 0] },
      },
      {
        name: '收藏',
        type: 'bar',
        data: data.map((i) => i.collects),
        barWidth: 13,
        itemStyle: { color: '#fbbf24', borderRadius: [0, 8, 8, 0] },
      },
    ],
  });
}

function handleResize() {
  charts.forEach((chart) => chart.resize());
}

async function loadAll() {
  loading.value = true;
  charts.forEach((chart) => chart.dispose());
  charts.length = 0;
  try {
    const [overviewData, chartData] = await Promise.all([getOverview(), getCharts()]);
    Object.assign(overview, overviewData);
    await nextTick();
    renderTrend(chartData.trend);
    renderCategory(chartData.categoryStats);
    renderStatus(chartData.statusStats);
    renderTop(chartData.topPlans);
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  loadAll();
  window.addEventListener('resize', handleResize);
});

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize);
  charts.forEach((chart) => chart.dispose());
});
</script>

<style scoped>
.page-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 18px;
  flex-wrap: wrap;
}

.page-head h1 {
  font-size: 24px;
}

.page-head p {
  margin-top: 6px;
  font-size: 13px;
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.stat-card {
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 14px;
}

.stat-icon {
  width: 46px;
  height: 46px;
  border-radius: 14px;
  display: grid;
  place-items: center;
  font-size: 22px;
  background: #f1f5f9;
  color: #475569;
}

.stat-icon.green {
  color: #16a34a;
}

.stat-icon.blue {
  color: #2563eb;
}

.stat-icon.orange {
  color: #ea580c;
}

.stat-icon.purple {
  color: #7c3aed;
}

.stat-icon.green {
  background: #ecfdf5;
}

.stat-icon.blue {
  background: #eff6ff;
}

.stat-icon.orange {
  background: #fff7ed;
}

.stat-icon.purple {
  background: #f5f3ff;
}

.stat-label {
  font-size: 13px;
  color: var(--cf-gray);
}

.stat-card strong {
  font-size: 26px;
  letter-spacing: 1px;
}

.chart-grid {
  margin-top: 16px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.chart-card {
  padding: 18px 20px 12px;
}

.chart-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
}

.chart-head h3 {
  font-size: 15px;
}

.chart-head span {
  font-size: 12px;
}

.chart {
  height: 280px;
  margin-top: 10px;
}

@media (max-width: 960px) {
  .stat-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .chart-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 560px) {
  .stat-card strong {
    font-size: 22px;
  }

  .chart {
    height: 240px;
  }
}
</style>
