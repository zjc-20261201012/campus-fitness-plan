<template>
  <div v-loading="loading" class="page">
    <template v-if="plan">
      <el-button text class="back" @click="$router.back()">
        <el-icon><ArrowLeft /></el-icon> 返回
      </el-button>

      <div class="detail-grid">
        <article class="panel main-card">
          <div class="cover" :class="`level-${plan.level}`">
            <img
              v-if="plan.cover && !coverError"
              :src="plan.cover"
              :alt="plan.title"
              @error="coverError = true"
            />
            <div v-else class="cover-fallback">
              <span>{{ levelText }}</span>
              <strong>{{ plan.category_name }}</strong>
            </div>
            <el-tag v-if="plan.status !== 'published'" class="status-tag" type="warning" effect="dark">
              {{ plan.statusText }}
            </el-tag>
          </div>

          <div class="content-body">
            <div class="title-row">
              <h1>{{ plan.title }}</h1>
              <el-tag type="success" effect="plain">{{ plan.category_name }}</el-tag>
            </div>

            <div class="meta-row">
              <span><el-icon><Timer /></el-icon>{{ plan.duration }} 分钟 / 次</span>
              <span v-if="plan.frequency"><el-icon><Calendar /></el-icon>{{ plan.frequency }}</span>
              <span v-if="plan.target"><el-icon><Aim /></el-icon>{{ plan.target }}</span>
              <span><el-icon><View /></el-icon>{{ plan.view_count }} 次浏览</span>
              <span>发布于 {{ (plan.created_at || '').slice(0, 10) }}</span>
            </div>

            <div class="tags">
              <el-tag v-for="tag in plan.tags" :key="tag" size="small" effect="plain" round>{{ tag }}</el-tag>
            </div>

            <el-alert
              v-if="plan.status === 'rejected' && plan.reject_reason"
              class="reject-alert"
              type="error"
              :closable="false"
              :title="`审核未通过：${plan.reject_reason}`"
              description="修改后可在「我的计划」中重新提交审核。"
            />

            <div class="content-text">{{ plan.content }}</div>

            <div class="action-bar">
              <el-button :type="plan.isLiked ? 'primary' : 'default'" round @click="handleLike">
                <el-icon><Pointer /></el-icon>
                {{ plan.isLiked ? '已点赞' : '点赞' }} {{ plan.like_count }}
              </el-button>
              <el-button :type="plan.isCollected ? 'success' : 'default'" round plain @click="handleCollect">
                <el-icon><Star /></el-icon>
                {{ plan.isCollected ? '已收藏' : '收藏' }} {{ plan.collect_count }}
              </el-button>
              <el-button v-if="canEdit" round plain @click="$router.push(`/plans/${plan.id}/edit`)">
                <el-icon><Edit /></el-icon> 编辑计划
              </el-button>
            </div>
          </div>
        </article>

        <aside class="side">
          <section class="panel author-card">
            <el-avatar :size="52" :src="plan.author_avatar || ''">
              {{ (plan.author_name || '同').slice(0, 1) }}
            </el-avatar>
            <div>
              <h3>{{ plan.author_name }}</h3>
              <p class="muted">{{ plan.author_bio || '这个同学很低调，还没有填写简介' }}</p>
            </div>
          </section>

          <section class="panel info-card">
            <h3>训练信息</h3>
            <dl>
              <div><dt>难度</dt><dd>{{ levelText }}</dd></div>
              <div><dt>单次时长</dt><dd>{{ plan.duration }} 分钟</dd></div>
              <div><dt>建议频率</dt><dd>{{ plan.frequency || '未填写' }}</dd></div>
              <div><dt>训练部位</dt><dd>{{ plan.target || '全身' }}</dd></div>
              <div><dt>计划状态</dt><dd>{{ plan.statusText }}</dd></div>
            </dl>
          </section>

          <section v-if="plan.logs?.length" class="panel info-card">
            <h3>状态流转记录</h3>
            <el-timeline class="timeline">
              <el-timeline-item
                v-for="(log, index) in plan.logs"
                :key="index"
                :timestamp="log.created_at"
                placement="top"
              >
                {{ statusLabel(log.from_status) }} → {{ statusLabel(log.to_status) }}
                <span class="muted">（{{ log.operator_name }}）</span>
                <p v-if="log.remark" class="log-remark">{{ log.remark }}</p>
              </el-timeline-item>
            </el-timeline>
          </section>
        </aside>
      </div>
    </template>

    <el-empty v-else-if="!loading" description="计划不存在或已被删除">
      <el-button type="primary" @click="$router.push('/')">回到计划广场</el-button>
    </el-empty>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { getPlanDetail, toggleCollect, toggleLike } from '@/api/plan';
import { useUserStore } from '@/stores/user';

const route = useRoute();
const router = useRouter();
const store = useUserStore();

const plan = ref(null);
const loading = ref(false);
// 封面文件被清理或路径失效时，回退到分类渐变占位块，避免详情页出现破图
const coverError = ref(false);

const LEVEL = { beginner: '初级', intermediate: '中级', advanced: '高级' };
const STATUS = { draft: '草稿', pending: '待审核', published: '已发布', rejected: '已驳回', offline: '已下架' };

const levelText = computed(() => LEVEL[plan.value?.level] || '初级');
const canEdit = computed(
  () =>
    plan.value &&
    store.user &&
    (store.user.id === plan.value.author_id || store.isAdmin) &&
    ['draft', 'rejected'].includes(plan.value.status)
);

function statusLabel(status) {
  return STATUS[status] || status;
}

async function fetchDetail() {
  loading.value = true;
  coverError.value = false;
  try {
    plan.value = await getPlanDetail(route.params.id);
  } catch (err) {
    plan.value = null;
  } finally {
    loading.value = false;
  }
}

function requireLogin() {
  if (store.isLoggedIn) return true;
  ElMessage.warning('登录后才能点赞/收藏');
  router.push({ name: 'login', query: { redirect: route.fullPath } });
  return false;
}

async function handleLike() {
  if (!requireLogin()) return;
  const data = await toggleLike(plan.value.id);
  plan.value.isLiked = data.active;
  plan.value.like_count = data.count;
}

async function handleCollect() {
  if (!requireLogin()) return;
  const data = await toggleCollect(plan.value.id);
  plan.value.isCollected = data.active;
  plan.value.collect_count = data.count;
}

onMounted(fetchDetail);
</script>

<style scoped>
.back {
  margin-bottom: 10px;
}

.detail-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 300px;
  gap: 20px;
  align-items: start;
}

.main-card {
  overflow: hidden;
}

.cover {
  height: 240px;
  background: linear-gradient(135deg, #d9f6e3, #f0fdf4);
  position: relative;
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
}

.cover-fallback {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #0f7a38;
}

.cover-fallback span {
  font-size: 13px;
  background: rgba(255, 255, 255, 0.8);
  padding: 3px 12px;
  border-radius: 20px;
}

.cover-fallback strong {
  font-size: 30px;
  letter-spacing: 2px;
}

.status-tag {
  position: absolute;
  top: 16px;
  right: 16px;
}

.content-body {
  padding: 26px 30px 30px;
}

.title-row {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.title-row h1 {
  font-size: 25px;
  line-height: 1.4;
}

.meta-row {
  margin-top: 12px;
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  font-size: 13px;
  color: var(--cf-gray);
}

.meta-row span {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.tags {
  margin-top: 14px;
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.reject-alert {
  margin-top: 16px;
}

.content-text {
  margin-top: 22px;
  padding: 20px 22px;
  background: #f8fbf9;
  border: 1px solid #e8f3ec;
  border-radius: 14px;
  font-size: 15px;
  line-height: 2;
  white-space: pre-line;
  color: #1f2937;
}

.action-bar {
  margin-top: 26px;
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.side {
  display: grid;
  gap: 16px;
}

.author-card {
  padding: 20px;
  display: flex;
  gap: 14px;
  align-items: center;
}

.author-card h3 {
  font-size: 16px;
}

.author-card p {
  margin-top: 4px;
  font-size: 12px;
  line-height: 1.6;
}

.info-card {
  padding: 20px;
}

.info-card h3 {
  font-size: 15px;
  margin-bottom: 14px;
}

.info-card dl {
  margin: 0;
  display: grid;
  gap: 10px;
}

.info-card dl div {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
}

.info-card dt {
  color: var(--cf-gray);
}

.info-card dd {
  margin: 0;
  font-weight: 600;
}

.timeline {
  padding-left: 2px;
  font-size: 13px;
}

.log-remark {
  margin-top: 4px;
  font-size: 12px;
  color: var(--cf-gray);
}

@media (max-width: 900px) {
  .detail-grid {
    grid-template-columns: 1fr;
  }

  .cover {
    height: 180px;
  }

  .content-body {
    padding: 20px;
  }

  .title-row h1 {
    font-size: 20px;
  }
}
</style>
