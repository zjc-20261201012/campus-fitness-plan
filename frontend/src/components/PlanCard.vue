<script setup>
import { computed } from 'vue'
import { LEVEL_MAP, PLAN_STATUS_MAP } from '@/api/category'

const props = defineProps({
  plan: { type: Object, required: true },
  // 我的计划里需要显示状态标签
  showStatus: { type: Boolean, default: false },
})

const emit = defineEmits(['open'])

const cover = computed(() => props.plan.cover || '')
const levelText = computed(() => LEVEL_MAP[props.plan.level] || '入门')
const statusMeta = computed(() => PLAN_STATUS_MAP[props.plan.status] || { label: props.plan.status, type: 'info' })
const tags = computed(() => (Array.isArray(props.plan.tags) ? props.plan.tags : []))
const initial = computed(() => (props.plan.title || 'CF').slice(0, 2))
</script>

<template>
  <article class="plan-card cf-card-hover" @click="emit('open', plan)">
    <div class="cover">
      <img v-if="cover" class="plan-cover" :src="cover" :alt="plan.title" />
      <div v-else class="plan-cover-placeholder">{{ initial }}</div>
      <el-tag v-if="showStatus" class="status" :type="statusMeta.type" effect="dark" size="small">
        {{ statusMeta.label }}
      </el-tag>
    </div>

    <div class="body">
      <h3 class="title">{{ plan.title }}</h3>

      <div class="meta">
        <span class="cat">{{ plan.category_name }}</span>
        <span class="dot">·</span>
        <span>{{ levelText }}</span>
        <span class="dot">·</span>
        <span>{{ plan.duration }} 分钟</span>
      </div>

      <div v-if="tags.length" class="tag-line">
        <el-tag v-for="t in tags" :key="t" size="small" type="info" effect="plain">{{ t }}</el-tag>
      </div>

      <p v-if="plan.status === 'rejected' && plan.reject_reason" class="reject">
        驳回原因：{{ plan.reject_reason }}
      </p>

      <div class="foot">
        <span class="author">{{ plan.author_name }}</span>
        <span class="views">{{ plan.view_count }} 次浏览</span>
      </div>
    </div>
  </article>
</template>

<style scoped>
.plan-card {
  background: #fff;
  border: 1px solid var(--cf-border);
  border-radius: var(--cf-radius);
  overflow: hidden;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  height: 100%;
}

.cover {
  position: relative;
  height: 132px;
  background: var(--cf-primary-light);
  overflow: hidden;
}

.status {
  position: absolute;
  top: 10px;
  left: 10px;
}

.body {
  padding: 14px 15px 13px;
  display: flex;
  flex-direction: column;
  gap: 9px;
  flex: 1;
}

.title {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.45;
  color: var(--cf-text);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 43px;
}

.meta {
  font-size: 12px;
  color: var(--cf-text-3);
  display: flex;
  align-items: center;
  gap: 4px;
}

.cat {
  color: var(--cf-primary-dark);
  background: var(--cf-primary-light);
  border-radius: 6px;
  padding: 1px 7px;
  font-size: 12px;
}

.dot {
  color: #d0d9df;
}

.reject {
  margin: 0;
  font-size: 12px;
  color: #c45656;
  background: #fef0f0;
  border-radius: 8px;
  padding: 6px 8px;
  line-height: 1.6;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.foot {
  margin-top: auto;
  padding-top: 6px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: var(--cf-text-3);
  border-top: 1px dashed var(--cf-border);
}

.author {
  color: var(--cf-text-2);
}
</style>
