<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { LEVEL_MAP, PLAN_STATUS_MAP } from '@/api/category'
import { fetchPlanDetail } from '@/api/plan'
import { useUserStore } from '@/stores/user'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const plan = ref(null)
const loading = ref(false)
const notFound = ref(false)
// 封面加载失败（文件被清理 / 路径失效）时回退到默认色块
const imageError = ref(false)

const cover = computed(() => (imageError.value ? '' : plan.value?.cover || ''))
const levelText = computed(() => LEVEL_MAP[plan.value?.level] || '入门')
const statusMeta = computed(() => PLAN_STATUS_MAP[plan.value?.status] || { label: '', type: 'info' })
const tags = computed(() => (Array.isArray(plan.value?.tags) ? plan.value.tags : []))
const isOwner = computed(() => plan.value && plan.value.author_id === userStore.userId)
const canEdit = computed(() => isOwner.value && ['draft', 'rejected'].includes(plan.value?.status))

async function load() {
  loading.value = true
  notFound.value = false
  imageError.value = false
  try {
    const res = await fetchPlanDetail(route.params.id)
    plan.value = res.data || null
  } catch (err) {
    notFound.value = true
    plan.value = null
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<template>
  <div class="page" v-loading="loading">
    <el-button text class="back" @click="router.back()">
      <el-icon><ArrowLeft /></el-icon>
      返回
    </el-button>

    <div v-if="notFound && !loading" class="panel empty">
      <p>该计划不存在，或尚未发布不可查看</p>
      <el-button type="primary" plain @click="router.push('/')">回到计划广场</el-button>
    </div>

    <template v-else-if="plan">
      <section class="detail-head">
        <div class="cover-box">
          <img v-if="cover" class="plan-cover" :src="cover" :alt="plan.title" @error="imageError = true" />
          <div v-else class="plan-cover-placeholder">{{ plan.title.slice(0, 2) }}</div>
        </div>

        <div class="head-info">
          <div class="status-line">
            <el-tag effect="plain" :type="statusMeta.type" size="small">{{ statusMeta.label }}</el-tag>
            <span class="cat">{{ plan.category_name }}</span>
          </div>

          <h1 class="title">{{ plan.title }}</h1>

          <div class="author-line">
            <span class="avatar">{{ plan.author_name.slice(0, 1) }}</span>
            <div>
              <div class="author-name">{{ plan.author_name }}</div>
              <div class="author-bio">{{ plan.author_bio || '这位同学还没有填写简介' }}</div>
            </div>
          </div>

          <div class="facts">
            <div class="fact"><span class="k">难度</span><span class="v">{{ levelText }}</span></div>
            <div class="fact"><span class="k">单次时长</span><span class="v">{{ plan.duration }} 分钟</span></div>
            <div class="fact"><span class="k">频率</span><span class="v">{{ plan.frequency || '未填写' }}</span></div>
            <div class="fact"><span class="k">目标部位</span><span class="v">{{ plan.target || '未填写' }}</span></div>
            <div class="fact"><span class="k">浏览</span><span class="v">{{ plan.view_count }}</span></div>
            <div class="fact"><span class="k">发布时间</span><span class="v">{{ plan.created_at }}</span></div>
          </div>

          <div v-if="tags.length" class="tag-line">
            <el-tag v-for="t in tags" :key="t" size="small" effect="plain" type="info">{{ t }}</el-tag>
          </div>

          <div class="actions">
            <el-button v-if="canEdit" type="primary" @click="router.push(`/plan/${plan.id}/edit`)">编辑计划</el-button>
            <el-button v-if="isOwner" @click="router.push('/my')">我的计划</el-button>
          </div>
        </div>
      </section>

      <el-alert
        v-if="plan.status === 'rejected' && plan.reject_reason"
        :title="`驳回原因：${plan.reject_reason}`"
        type="error"
        :closable="false"
        show-icon
        class="reject-alert"
      />

      <section class="panel">
        <div class="panel-head">
          <span class="panel-title">训练内容</span>
        </div>
        <div class="detail-content">{{ plan.content }}</div>
      </section>

      <section v-if="plan.logs && plan.logs.length" class="panel">
        <div class="panel-head">
          <span class="panel-title">状态记录</span>
          <span class="muted">{{ plan.logs.length }} 条</span>
        </div>
        <el-timeline>
          <el-timeline-item
            v-for="(log, index) in plan.logs"
            :key="index"
            :timestamp="`${log.created_at} · ${log.operator_name}`"
            placement="top"
          >
            <span class="log-text">
              {{ PLAN_STATUS_MAP[log.from_status]?.label || '—' }} → {{ PLAN_STATUS_MAP[log.to_status]?.label || log.to_status }}
            </span>
            <span v-if="log.remark" class="muted">　{{ log.remark }}</span>
          </el-timeline-item>
        </el-timeline>
      </section>
    </template>
  </div>
</template>

<style scoped>
.back {
  margin-bottom: 10px;
}

.detail-head {
  display: grid;
  grid-template-columns: 340px 1fr;
  gap: 24px;
  background: #fff;
  border: 1px solid var(--cf-border);
  border-radius: var(--cf-radius);
  box-shadow: var(--cf-shadow);
  padding: 20px;
}

.cover-box {
  height: 220px;
  border-radius: 12px;
  overflow: hidden;
  background: var(--cf-primary-light);
}

.head-info {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.status-line {
  display: flex;
  align-items: center;
  gap: 8px;
}

.cat {
  font-size: 12px;
  color: var(--cf-primary-dark);
  background: var(--cf-primary-light);
  border-radius: 6px;
  padding: 2px 8px;
}

.title {
  margin: 0;
  font-size: 24px;
  line-height: 1.4;
  font-weight: 700;
}

.author-line {
  display: flex;
  align-items: center;
  gap: 10px;
}

.avatar {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--cf-primary-light);
  color: var(--cf-primary-dark);
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
}

.author-name {
  font-size: 14px;
  font-weight: 600;
}

.author-bio {
  font-size: 12px;
  color: var(--cf-text-3);
}

.facts {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px 18px;
  padding: 14px 0;
  border-top: 1px dashed var(--cf-border);
  border-bottom: 1px dashed var(--cf-border);
}

.fact {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.fact .k {
  font-size: 12px;
  color: var(--cf-text-3);
}

.fact .v {
  font-size: 14px;
  color: var(--cf-text);
}

.actions {
  display: flex;
  gap: 10px;
  margin-top: auto;
}

.reject-alert {
  margin-top: 14px;
}

.log-text {
  font-weight: 600;
  font-size: 13px;
}

@media (max-width: 860px) {
  .detail-head {
    grid-template-columns: 1fr;
  }
  .cover-box {
    height: 180px;
  }
  .facts {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
