<template>
  <div class="page">
    <div class="page-head">
      <div>
        <h1>后台管理</h1>
        <p class="muted">内容审核、分类维护、用户启用禁用，全部操作均记录可追溯。</p>
      </div>
      <el-tag type="success" effect="light">当前身份：管理员</el-tag>
    </div>

    <div class="panel admin-card">
      <el-tabs v-model="tab">
        <!-- ---------------- 计划审核 ---------------- -->
        <el-tab-pane label="计划审核" name="audit">
          <div class="toolbar">
            <el-input
              v-model="planQuery.keyword"
              placeholder="搜索计划标题"
              clearable
              style="width: 220px"
              @keyup.enter="loadPlans"
              @clear="loadPlans"
            >
              <template #prefix><el-icon><Search /></el-icon></template>
            </el-input>
            <el-select v-model="planQuery.status" style="width: 140px" @change="onPlanFilter">
              <el-option label="待审核" value="pending" />
              <el-option label="已通过" value="published" />
              <el-option label="已驳回" value="rejected" />
              <el-option label="全部状态" value="" />
            </el-select>
            <el-button type="primary" plain @click="loadPlans">查询</el-button>
            <span class="muted total-text">共 {{ planTotal }} 条</span>
          </div>

          <el-table v-loading="planLoading" :data="plans" empty-text="暂无待处理内容">
            <el-table-column label="计划" min-width="260">
              <template #default="{ row }">
                <div class="plan-cell" @click="$router.push(`/plans/${row.id}`)">
                  <strong>{{ row.title }}</strong>
                  <span class="muted">{{ row.category_name }} · {{ row.author_name }} · {{ (row.created_at || '').slice(0, 16) }}</span>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="状态" width="110">
              <template #default="{ row }">
                <el-tag :type="statusType(row.status)" effect="light">{{ row.statusText }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="数据" width="150" align="center">
              <template #default="{ row }">
                <span class="muted small">浏览 {{ row.view_count }} · 赞 {{ row.like_count }}</span>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="220" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" @click="$router.push(`/plans/${row.id}`)">查看</el-button>
                <template v-if="row.status === 'pending'">
                  <el-button link type="success" @click="handlePass(row)">通过</el-button>
                  <el-button link type="danger" @click="openReject(row)">驳回</el-button>
                </template>
                <el-tooltip v-else-if="row.reject_reason" :content="`驳回原因：${row.reject_reason}`">
                  <el-button link type="info">驳回原因</el-button>
                </el-tooltip>
              </template>
            </el-table-column>
          </el-table>

          <div v-if="planTotal > planQuery.pageSize" class="pagination">
            <el-pagination
              v-model:current-page="planQuery.page"
              background
              layout="prev, pager, next"
              :page-size="planQuery.pageSize"
              :total="planTotal"
              @current-change="loadPlans"
            />
          </div>
        </el-tab-pane>

        <!-- ---------------- 分类管理 ---------------- -->
        <el-tab-pane label="分类管理" name="category">
          <div class="toolbar">
            <span class="muted">分类用于计划归类与筛选，停用后前台不再展示。</span>
            <el-button type="primary" @click="openCategory()">
              <el-icon><Plus /></el-icon> 新增分类
            </el-button>
          </div>

          <el-table v-loading="categoryLoading" :data="categories">
            <el-table-column prop="id" label="ID" width="70" />
            <el-table-column prop="name" label="分类名称" width="150" />
            <el-table-column prop="description" label="说明" min-width="220" show-overflow-tooltip />
            <el-table-column prop="sort" label="排序" width="80" align="center" />
            <el-table-column label="计划数" width="90" align="center">
              <template #default="{ row }">{{ row.plan_count }}</template>
            </el-table-column>
            <el-table-column label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="row.status === 1 ? 'success' : 'info'" effect="light">
                  {{ row.status === 1 ? '启用' : '停用' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" @click="openCategory(row)">编辑</el-button>
                <el-button link type="danger" @click="handleDeleteCategory(row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <!-- ---------------- 用户管理 ---------------- -->
        <el-tab-pane label="用户管理" name="user">
          <div class="toolbar">
            <el-input
              v-model="userQuery.keyword"
              placeholder="搜索账号或昵称"
              clearable
              style="width: 200px"
              @keyup.enter="onUserFilter"
              @clear="onUserFilter"
            >
              <template #prefix><el-icon><Search /></el-icon></template>
            </el-input>
            <el-select v-model="userQuery.role" placeholder="全部角色" clearable style="width: 130px" @change="onUserFilter">
              <el-option label="普通用户" value="user" />
              <el-option label="管理员" value="admin" />
            </el-select>
            <el-select v-model="userQuery.status" placeholder="全部状态" clearable style="width: 130px" @change="onUserFilter">
              <el-option label="启用" value="1" />
              <el-option label="禁用" value="0" />
            </el-select>
            <span class="muted total-text">共 {{ userTotal }} 位用户</span>
          </div>

          <el-table v-loading="userLoading" :data="users">
            <el-table-column label="用户" min-width="200">
              <template #default="{ row }">
                <div class="user-cell">
                  <el-avatar :size="32" :src="row.avatar || ''">{{ row.nickname.slice(0, 1) }}</el-avatar>
                  <div>
                    <strong>{{ row.nickname }}</strong>
                    <span class="muted">@{{ row.username }}</span>
                  </div>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="角色" width="100">
              <template #default="{ row }">
                <el-tag :type="row.role === 'admin' ? 'warning' : 'info'" effect="plain">
                  {{ row.role === 'admin' ? '管理员' : '普通用户' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="计划数" width="90" align="center">
              <template #default="{ row }">{{ row.plan_count }}</template>
            </el-table-column>
            <el-table-column label="注册时间" width="120">
              <template #default="{ row }">{{ (row.created_at || '').slice(0, 10) }}</template>
            </el-table-column>
            <el-table-column label="状态" width="160" fixed="right">
              <template #default="{ row }">
                <el-switch
                  :model-value="row.status === 1"
                  :disabled="row.role === 'admin'"
                  active-text="启用"
                  inactive-text="禁用"
                  inline-prompt
                  @change="handleToggleUser(row)"
                />
              </template>
            </el-table-column>
          </el-table>

          <div v-if="userTotal > userQuery.pageSize" class="pagination">
            <el-pagination
              v-model:current-page="userQuery.page"
              background
              layout="prev, pager, next"
              :page-size="userQuery.pageSize"
              :total="userTotal"
              @current-change="loadUsers"
            />
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>

    <!-- 驳回弹窗 -->
    <el-dialog v-model="rejectVisible" title="驳回原因" width="440px">
      <el-input
        v-model="rejectReason"
        type="textarea"
        :rows="4"
        maxlength="200"
        show-word-limit
        placeholder="请说明驳回原因，作者会看到这段内容"
      />
      <template #footer>
        <el-button @click="rejectVisible = false">取消</el-button>
        <el-button type="danger" :loading="rejectLoading" @click="handleReject">确认驳回</el-button>
      </template>
    </el-dialog>

    <!-- 分类编辑弹窗 -->
    <el-dialog v-model="categoryVisible" :title="categoryForm.id ? '编辑分类' : '新增分类'" width="460px">
      <el-form ref="categoryFormRef" :model="categoryForm" :rules="categoryRules" label-position="top">
        <el-form-item label="分类名称" prop="name">
          <el-input v-model="categoryForm.name" maxlength="16" show-word-limit />
        </el-form-item>
        <el-form-item label="分类说明">
          <el-input v-model="categoryForm.description" type="textarea" :rows="3" maxlength="200" show-word-limit />
        </el-form-item>
        <div class="dialog-row">
          <el-form-item label="排序值" prop="sort">
            <el-input-number v-model="categoryForm.sort" :min="0" :max="999" />
          </el-form-item>
          <el-form-item label="状态">
            <el-switch v-model="categoryForm.status" :active-value="1" :inactive-value="0" active-text="启用" inactive-text="停用" />
          </el-form-item>
        </div>
      </el-form>
      <template #footer>
        <el-button @click="categoryVisible = false">取消</el-button>
        <el-button type="primary" :loading="categorySaving" @click="handleSaveCategory">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { auditPlan, getPlans } from '@/api/plan';
import { createCategory, deleteCategory, getCategories, updateCategory } from '@/api/category';
import { getUsers, toggleUserStatus } from '@/api/admin';

const tab = ref('audit');

/* ---------------- 计划审核 ---------------- */
const plans = ref([]);
const planTotal = ref(0);
const planLoading = ref(false);
const planQuery = reactive({ page: 1, pageSize: 8, status: 'pending', keyword: '', scope: 'admin' });

const STATUS_TYPE = { draft: 'info', pending: 'warning', published: 'success', rejected: 'danger', offline: 'info' };
const statusType = (status) => STATUS_TYPE[status] || 'info';

async function loadPlans() {
  planLoading.value = true;
  try {
    const data = await getPlans({ ...planQuery });
    plans.value = data.list;
    planTotal.value = data.total;
  } finally {
    planLoading.value = false;
  }
}

function onPlanFilter() {
  planQuery.page = 1;
  loadPlans();
}

async function handlePass(row) {
  await ElMessageBox.confirm(`确定审核通过《${row.title}》吗？通过后将展示在计划广场。`, '审核通过', {
    type: 'success',
  });
  await auditPlan(row.id, { status: 'published' });
  ElMessage.success('已通过审核');
  loadPlans();
  loadCategories();
}

const rejectVisible = ref(false);
const rejectReason = ref('');
const rejectLoading = ref(false);
const rejectTarget = ref(null);

function openReject(row) {
  rejectTarget.value = row;
  rejectReason.value = '';
  rejectVisible.value = true;
}

async function handleReject() {
  if (!rejectReason.value.trim()) {
    ElMessage.warning('请填写驳回原因');
    return;
  }
  rejectLoading.value = true;
  try {
    await auditPlan(rejectTarget.value.id, { status: 'rejected', reason: rejectReason.value.trim() });
    ElMessage.success('已驳回');
    rejectVisible.value = false;
    loadPlans();
  } finally {
    rejectLoading.value = false;
  }
}

/* ---------------- 分类管理 ---------------- */
const categories = ref([]);
const categoryLoading = ref(false);
const categoryVisible = ref(false);
const categorySaving = ref(false);
const categoryFormRef = ref();
const categoryForm = reactive({ id: null, name: '', description: '', sort: 0, status: 1 });

const categoryRules = {
  name: [{ required: true, message: '请输入分类名称', trigger: 'blur' }],
};

async function loadCategories() {
  categoryLoading.value = true;
  try {
    categories.value = await getCategories({ all: 1 });
  } finally {
    categoryLoading.value = false;
  }
}

function openCategory(row) {
  Object.assign(categoryForm, {
    id: row?.id || null,
    name: row?.name || '',
    description: row?.description || '',
    sort: row?.sort || 0,
    status: row?.status ?? 1,
  });
  categoryVisible.value = true;
}

async function handleSaveCategory() {
  const valid = await categoryFormRef.value.validate().catch(() => false);
  if (!valid) return;

  categorySaving.value = true;
  try {
    const payload = {
      name: categoryForm.name,
      description: categoryForm.description,
      sort: categoryForm.sort,
      status: categoryForm.status,
    };
    if (categoryForm.id) await updateCategory(categoryForm.id, payload);
    else await createCategory(payload);
    ElMessage.success('保存成功');
    categoryVisible.value = false;
    loadCategories();
  } finally {
    categorySaving.value = false;
  }
}

async function handleDeleteCategory(row) {
  await ElMessageBox.confirm(`确定删除分类「${row.name}」吗？`, '删除确认', { type: 'warning' });
  await deleteCategory(row.id);
  ElMessage.success('已删除');
  loadCategories();
}

/* ---------------- 用户管理 ---------------- */
const users = ref([]);
const userTotal = ref(0);
const userLoading = ref(false);
const userQuery = reactive({ page: 1, pageSize: 10, keyword: '', role: '', status: '' });

async function loadUsers() {
  userLoading.value = true;
  try {
    const data = await getUsers({ ...userQuery });
    users.value = data.list;
    userTotal.value = data.total;
  } finally {
    userLoading.value = false;
  }
}

function onUserFilter() {
  userQuery.page = 1;
  loadUsers();
}

async function handleToggleUser(row) {
  const action = row.status === 1 ? '禁用' : '启用';
  await ElMessageBox.confirm(`确定${action}用户「${row.nickname}」吗？`, '提示', { type: 'warning' });
  const data = await toggleUserStatus(row.id);
  row.status = data.status;
  ElMessage.success(`已${action}`);
  loadUsers();
}

onMounted(() => {
  loadPlans();
  loadCategories();
  loadUsers();
});
</script>

<style scoped>
.page-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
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

.admin-card {
  padding: 10px 20px 20px;
}

.toolbar {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 6px 0 14px;
  flex-wrap: wrap;
}

.total-text {
  font-size: 12px;
}

.plan-cell {
  display: flex;
  flex-direction: column;
  gap: 4px;
  cursor: pointer;
}

.plan-cell strong {
  font-size: 14px;
}

.plan-cell .muted {
  font-size: 12px;
}

.small {
  font-size: 12px;
}

.user-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}

.user-cell div {
  display: flex;
  flex-direction: column;
  line-height: 1.4;
}

.user-cell .muted {
  font-size: 12px;
}

.pagination {
  margin-top: 18px;
  display: flex;
  justify-content: flex-end;
}

.dialog-row {
  display: flex;
  gap: 24px;
  align-items: flex-start;
}

@media (max-width: 768px) {
  .admin-card {
    padding: 8px 12px 16px;
  }
}
</style>
