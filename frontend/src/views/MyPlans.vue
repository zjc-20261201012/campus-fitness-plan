<template>
  <div class="page">
    <div class="page-head">
      <div>
        <h1>我的计划</h1>
        <p class="muted">管理自己发布的训练计划，查看收藏内容，导出记录。</p>
      </div>
      <div class="head-actions">
        <el-button round :loading="exporting" @click="handleExport">
          <el-icon><Download /></el-icon> 导出我的计划
        </el-button>
        <el-button type="primary" round @click="$router.push('/publish')">
          <el-icon><Plus /></el-icon> 发布计划
        </el-button>
      </div>
    </div>

    <div class="panel table-card">
      <el-tabs v-model="tab" @tab-change="onTabChange">
        <el-tab-pane label="我发布的" name="mine" />
        <el-tab-pane label="我收藏的" name="collected" />
      </el-tabs>

      <el-table v-loading="loading" :data="list" style="width: 100%" empty-text="暂无数据">
        <el-table-column label="计划" min-width="240">
          <template #default="{ row }">
            <div class="plan-cell" @click="$router.push(`/plans/${row.id}`)">
              <strong>{{ row.title }}</strong>
              <span class="muted">{{ row.category_name }} · {{ levelText(row.level) }}</span>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="状态" width="140">
          <template #default="{ row }">
            <el-tooltip
              v-if="row.status === 'rejected' && row.reject_reason"
              :content="`驳回原因：${row.reject_reason}`"
              placement="top"
            >
              <el-tag type="danger" effect="light">已驳回</el-tag>
            </el-tooltip>
            <el-tag v-else :type="statusType(row.status)" effect="light">{{ statusText(row.status) }}</el-tag>
          </template>
        </el-table-column>

        <el-table-column label="浏览 / 点赞 / 收藏" width="160" align="center">
          <template #default="{ row }">
            <span class="muted nums">{{ row.view_count }} / {{ row.like_count }} / {{ row.collect_count }}</span>
          </template>
        </el-table-column>

        <el-table-column label="更新时间" width="120">
          <template #default="{ row }">{{ (row.updated_at || '').slice(0, 10) }}</template>
        </el-table-column>

        <el-table-column label="操作" width="230" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="$router.push(`/plans/${row.id}`)">查看</el-button>

            <template v-if="tab === 'mine'">
              <el-button
                v-if="['draft', 'rejected'].includes(row.status)"
                link
                type="primary"
                @click="$router.push(`/plans/${row.id}/edit`)"
              >
                编辑
              </el-button>
              <el-button
                v-if="['draft', 'rejected'].includes(row.status)"
                link
                type="success"
                @click="handleStatus(row, 'submit')"
              >
                提交审核
              </el-button>
              <el-button v-if="row.status === 'published'" link type="warning" @click="handleStatus(row, 'offline')">
                下架
              </el-button>
              <el-button v-if="row.status === 'offline'" link type="success" @click="handleStatus(row, 'republish')">
                重新提交
              </el-button>
              <el-button
                v-if="['draft', 'rejected', 'offline'].includes(row.status)"
                link
                type="danger"
                @click="handleDelete(row)"
              >
                删除
              </el-button>
            </template>
            <el-button v-else link type="warning" @click="handleUncollect(row)">取消收藏</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div v-if="total > query.pageSize" class="pagination">
        <el-pagination
          v-model:current-page="query.page"
          background
          layout="prev, pager, next, total"
          :page-size="query.pageSize"
          :total="total"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref, watch } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { changePlanStatus, deletePlan, exportPlans, getPlans, toggleCollect } from '@/api/plan';

const tab = ref('mine');
const list = ref([]);
const total = ref(0);
const loading = ref(false);
const exporting = ref(false);

const query = reactive({ page: 1, pageSize: 8, scope: 'mine' });

const LEVEL = { beginner: '初级', intermediate: '中级', advanced: '高级' };
const STATUS = {
  draft: { text: '草稿', type: 'info' },
  pending: { text: '待审核', type: 'warning' },
  published: { text: '已发布', type: 'success' },
  rejected: { text: '已驳回', type: 'danger' },
  offline: { text: '已下架', type: 'info' },
};

const levelText = (level) => LEVEL[level] || '初级';
const statusText = (status) => STATUS[status]?.text || status;
const statusType = (status) => STATUS[status]?.type || 'info';

async function fetchList() {
  loading.value = true;
  try {
    const data = await getPlans({ ...query });
    list.value = data.list;
    total.value = data.total;
  } finally {
    loading.value = false;
  }
}

function onTabChange() {
  query.page = 1;
  query.scope = tab.value;
  fetchList();
}

async function handleStatus(row, action) {
  const actionText = { submit: '提交审核', offline: '下架', republish: '重新提交审核' }[action];
  await ElMessageBox.confirm(`确定要${actionText}《${row.title}》吗？`, '提示', { type: 'warning' });
  await changePlanStatus(row.id, action);
  ElMessage.success(`${actionText}成功`);
  fetchList();
}

async function handleDelete(row) {
  await ElMessageBox.confirm(`删除后不可恢复，确定删除《${row.title}》吗？`, '删除确认', {
    type: 'warning',
    confirmButtonText: '确定删除',
  });
  await deletePlan(row.id);
  ElMessage.success('已删除');
  if (list.value.length === 1 && query.page > 1) query.page -= 1;
  fetchList();
}

async function handleUncollect(row) {
  await toggleCollect(row.id);
  ElMessage.success('已取消收藏');
  fetchList();
}

async function handleExport() {
  exporting.value = true;
  try {
    const response = await exportPlans({});
    const blob = new Blob([response.data], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `训练计划_${new Date().toISOString().slice(0, 10)}.xlsx`;
    link.click();
    URL.revokeObjectURL(url);
    ElMessage.success('导出成功');
  } finally {
    exporting.value = false;
  }
}

watch(() => query.page, fetchList);

onMounted(fetchList);
</script>

<style scoped>
.page-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.page-head h1 {
  font-size: 24px;
}

.page-head p {
  margin-top: 6px;
  font-size: 13px;
}

.head-actions {
  display: flex;
  gap: 10px;
}

.table-card {
  padding: 12px 20px 20px;
}

.plan-cell {
  display: flex;
  flex-direction: column;
  gap: 4px;
  cursor: pointer;
}

.plan-cell strong {
  font-size: 14px;
  color: #0f172a;
}

.plan-cell .muted {
  font-size: 12px;
}

.nums {
  font-size: 12px;
}

.pagination {
  margin-top: 18px;
  display: flex;
  justify-content: flex-end;
}

@media (max-width: 768px) {
  .page-head h1 {
    font-size: 20px;
  }
}
</style>
