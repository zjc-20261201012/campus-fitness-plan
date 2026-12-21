<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { PLAN_STATUS_MAP, STATUS_OPTIONS } from '@/api/category'
import { changePlanStatus, deletePlan, fetchMyPlans } from '@/api/plan'

const router = useRouter()

const list = ref([])
const total = ref(0)
const loading = ref(false)
const acting = ref(0)

const query = reactive({ page: 1, pageSize: 6, status: '', keyword: '' })

const tabs = computed(() => [{ value: '', label: '全部' }, ...STATUS_OPTIONS])

function statusMeta(status) {
  return PLAN_STATUS_MAP[status] || { label: status, type: 'info' }
}

async function load() {
  loading.value = true
  try {
    const res = await fetchMyPlans({ ...query })
    list.value = res.data?.list || []
    total.value = res.data?.total || 0
  } catch (err) {
    list.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

function switchTab(value) {
  query.status = value
  query.page = 1
  load()
}

function search() {
  query.page = 1
  load()
}

function changePage(page) {
  query.page = page
  load()
}

// 作者侧状态操作：提交审核 / 下架 / 重新提交
async function handleAction(plan, action, label) {
  if (action !== 'submit') {
    try {
      await ElMessageBox.confirm(`确定要${label}「${plan.title}」吗？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      })
    } catch {
      return
    }
  }

  acting.value = plan.id
  try {
    await changePlanStatus(plan.id, action)
    ElMessage.success(`${label}成功`)
    load()
  } catch (err) {
    // 拦截器已提示
  } finally {
    acting.value = 0
  }
}

async function handleDelete(plan) {
  try {
    await ElMessageBox.confirm(`删除后不可恢复，确定删除「${plan.title}」吗？`, '删除确认', {
      confirmButtonText: '删除',
      cancelButtonText: '取消',
      type: 'error',
    })
  } catch {
    return
  }

  try {
    await deletePlan(plan.id)
    ElMessage.success('已删除')
    if (list.value.length === 1 && query.page > 1) query.page -= 1
    load()
  } catch (err) {
    // 拦截器已提示
  }
}

function canEdit(plan) {
  return ['draft', 'rejected'].includes(plan.status)
}

onMounted(load)
</script>

<template>
  <div class="page">
    <div class="page-head">
      <div>
        <h2 class="page-title">我的计划</h2>
        <p class="page-sub">共 {{ total }} 份，草稿与已驳回的内容可编辑后重新提交审核。</p>
      </div>
      <el-button type="primary" @click="router.push('/publish')">发布新计划</el-button>
    </div>

    <div class="filter-bar">
      <el-radio-group :model-value="query.status" @change="switchTab">
        <el-radio-button v-for="t in tabs" :key="t.value" :value="t.value">{{ t.label }}</el-radio-button>
      </el-radio-group>
      <div class="spacer" />
      <el-input
        v-model="query.keyword"
        placeholder="搜索我的计划"
        clearable
        style="width: 220px"
        @keyup.enter="search"
        @clear="search"
      />
      <el-button @click="search">搜索</el-button>
    </div>

    <div v-loading="loading" class="panel list-panel">
      <div v-if="!list.length && !loading" class="empty">
        <p>这里还没有计划</p>
        <el-button type="primary" plain @click="router.push('/publish')">去发布第一份</el-button>
      </div>

      <div v-for="p in list" :key="p.id" class="row">
        <div class="row-main">
          <div class="row-title-line">
            <el-tag :type="statusMeta(p.status).type" size="small" effect="light">
              {{ statusMeta(p.status).label }}
            </el-tag>
            <span class="row-title" @click="router.push(`/plan/${p.id}`)">{{ p.title }}</span>
          </div>
          <div class="row-meta">
            <span>{{ p.category_name }}</span>
            <span class="dot">·</span>
            <span>{{ p.duration }} 分钟</span>
            <span class="dot">·</span>
            <span>{{ p.view_count }} 次浏览</span>
            <span class="dot">·</span>
            <span>更新于 {{ p.updated_at }}</span>
          </div>
          <p v-if="p.status === 'rejected' && p.reject_reason" class="row-reject">驳回原因：{{ p.reject_reason }}</p>
        </div>

        <div class="row-actions">
          <el-button size="small" text type="primary" @click="router.push(`/plan/${p.id}`)">查看</el-button>
          <el-button v-if="canEdit(p)" size="small" text type="primary" @click="router.push(`/plan/${p.id}/edit`)">
            编辑
          </el-button>
          <el-button
            v-if="canEdit(p)"
            size="small"
            text
            type="success"
            :loading="acting === p.id"
            @click="handleAction(p, 'submit', '提交审核')"
          >
            提交审核
          </el-button>
          <el-button
            v-if="p.status === 'published'"
            size="small"
            text
            type="warning"
            :loading="acting === p.id"
            @click="handleAction(p, 'offline', '下架')"
          >
            下架
          </el-button>
          <el-button
            v-if="p.status === 'offline'"
            size="small"
            text
            type="success"
            :loading="acting === p.id"
            @click="handleAction(p, 'republish', '重新提交')"
          >
            重新提交
          </el-button>
          <el-button
            v-if="['draft', 'rejected', 'offline'].includes(p.status)"
            size="small"
            text
            type="danger"
            @click="handleDelete(p)"
          >
            删除
          </el-button>
        </div>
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
.list-panel {
  padding: 6px 20px;
}

.row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 18px;
  padding: 16px 0;
  border-bottom: 1px solid var(--cf-border);
}

.row:last-child {
  border-bottom: none;
}

.row-title-line {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 7px;
}

.row-title {
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  color: var(--cf-text);
}

.row-title:hover {
  color: var(--cf-primary);
}

.row-meta {
  font-size: 12px;
  color: var(--cf-text-3);
  display: flex;
  align-items: center;
  gap: 5px;
  flex-wrap: wrap;
}

.dot {
  color: #d6dee4;
}

.row-reject {
  margin: 8px 0 0;
  font-size: 12px;
  color: #c45656;
  background: #fef0f0;
  border-radius: 8px;
  padding: 6px 10px;
  line-height: 1.6;
  max-width: 640px;
}

.row-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: flex-end;
  flex-shrink: 0;
}

@media (max-width: 760px) {
  .row {
    flex-direction: column;
  }
  .row-actions {
    justify-content: flex-start;
  }
}
</style>
