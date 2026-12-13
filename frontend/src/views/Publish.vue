<template>
  <div class="publish-wrap">
    <el-card class="publish-card">
      <h2>发布健身训练计划</h2>
      <el-form :model="form" label-width="80px">
        <el-form-item label="计划名称">
          <el-input v-model="form.title" placeholder="给你的训练计划起个名字"/>
        </el-form-item>
        <el-form-item label="训练类型">
          <el-select v-model="form.type" placeholder="选择训练类型">
            <el-option label="增肌" value="增肌"/>
            <el-option label="减脂" value="减脂"/>
            <el-option label="耐力" value="耐力"/>
            <el-option label="塑形" value="塑形"/>
          </el-select>
        </el-form-item>
        <el-form-item label="计划内容">
          <el-input type="textarea" v-model="form.content" rows="6" placeholder="详细写你的健身训练安排"/>
        </el-form-item>
        <el-form-item>
          <el-button @click="router.back()">返回</el-button>
          <el-button type="primary" @click="submitPlan">提交发布</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { createPlan } from '@/api/plan'
const router = useRouter()

const form = {
  title:'',
  type:'',
  content:''
}

const submitPlan = async () => {
  const res = await createPlan(form)
  if(res.code === 200){
    ElMessage.success("训练计划发布成功！")
    router.push('/home')
  }else{
    ElMessage.error(res.msg || "发布失败")
  }
}
</script>

<style scoped>
.publish-wrap{
  min-height:100vh;
  background:#f0f7ff;
  display:flex;
  justify-content:center;
  padding:40px 0;
}
.publish-card{
  width:600px;
  border-radius:16px;
}
h2{
  text-align:center;
  margin-bottom:24px;
  color:#2c3e50;
}
</style>