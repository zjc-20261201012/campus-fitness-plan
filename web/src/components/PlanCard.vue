<template>
  <article class="plan-card cf-card-hover" @click="$router.push(`/plans/${plan.id}`)">
    <div class="cover" :class="`level-${plan.level}`">
      <img v-if="plan.cover" :src="plan.cover" :alt="plan.title" loading="lazy" />
      <div v-else class="cover-placeholder">
        <span class="cover-mark">{{ plan.category_name }}</span>
        <span class="cover-sub">训练计划</span>
      </div>
      <span class="level-badge">{{ levelText }}</span>
    </div>

    <div class="body">
      <h3 class="title">{{ plan.title }}</h3>
      <div class="tags">
        <el-tag v-for="tag in (plan.tags || []).slice(0, 3)" :key="tag" size="small" effect="plain" type="success">
          {{ tag }}
        </el-tag>
      </div>
      <div class="meta">
        <span><el-icon><Timer /></el-icon>{{ plan.duration }} 分钟</span>
        <span v-if="plan.frequency"><el-icon><Calendar /></el-icon>{{ plan.frequency }}</span>
        <span v-if="plan.target"><el-icon><Aim /></el-icon>{{ plan.target }}</span>
      </div>

      <div class="footer">
        <div class="author">
          <el-avatar :size="24" :src="plan.author_avatar || ''">{{ (plan.author_name || '同').slice(0, 1) }}</el-avatar>
          <span>{{ plan.author_name }}</span>
        </div>
        <div class="stats">
          <span><el-icon><View /></el-icon>{{ plan.view_count }}</span>
          <span><el-icon><Star /></el-icon>{{ plan.collect_count }}</span>
          <span><el-icon><Pointer /></el-icon>{{ plan.like_count }}</span>
        </div>
      </div>
    </div>
  </article>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  plan: { type: Object, required: true },
});

const LEVEL = { beginner: '初级', intermediate: '中级', advanced: '高级' };

const levelText = computed(() => LEVEL[props.plan.level] || '初级');
</script>

<style scoped>
.plan-card {
  background: #fff;
  border-radius: 18px;
  overflow: hidden;
  border: 1px solid var(--cf-line);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  height: 100%;
}

.cover {
  position: relative;
  height: 156px;
  background: linear-gradient(135deg, #d9f6e3, #f0fdf4);
}

.cover.level-intermediate {
  background: linear-gradient(135deg, #e0f2fe, #ecfeff);
}

.cover.level-advanced {
  background: linear-gradient(135deg, #ffe8d6, #fff7ed);
}

.cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.cover-placeholder {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  position: relative;
}

.cover-placeholder::before,
.cover-placeholder::after {
  content: '';
  position: absolute;
  border-radius: 50%;
  border: 1px solid rgba(15, 122, 56, 0.12);
}

.cover-placeholder::before {
  width: 150px;
  height: 150px;
}

.cover-placeholder::after {
  width: 210px;
  height: 210px;
  border-color: rgba(15, 122, 56, 0.07);
}

.cover-mark {
  position: relative;
  z-index: 1;
  font-size: 30px;
  font-weight: 800;
  letter-spacing: 6px;
  color: rgba(15, 122, 56, 0.45);
  text-indent: 6px;
}

.cover-sub {
  position: relative;
  z-index: 1;
  font-size: 11px;
  letter-spacing: 3px;
  color: rgba(71, 85, 105, 0.65);
  background: rgba(255, 255, 255, 0.7);
  padding: 2px 10px;
  border-radius: 20px;
}

.level-badge {
  position: absolute;
  top: 12px;
  right: 12px;
  font-size: 12px;
  padding: 3px 10px;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.9);
  color: #0f7a38;
  font-weight: 600;
}

.body {
  padding: 16px 16px 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  flex: 1;
}

.title {
  font-size: 16px;
  line-height: 1.45;
  height: 46px;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.tags {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  min-height: 24px;
}

.meta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  font-size: 12px;
  color: var(--cf-gray);
}

.meta span {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.footer {
  margin-top: auto;
  padding-top: 12px;
  border-top: 1px dashed var(--cf-line);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.author {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #334155;
}

.stats {
  display: flex;
  gap: 10px;
  font-size: 12px;
  color: #94a3b8;
}

.stats span {
  display: inline-flex;
  align-items: center;
  gap: 3px;
}
</style>
