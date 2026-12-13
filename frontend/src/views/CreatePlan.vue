<template>
  <div class="container">
    <el-card class="card">
      <template #header>
        <div class="card-header">
          <span>📝 发布健身训练计划</span>
        </div>
      </template>
      <el-form :model="form" label-width="100px">
        <el-form-item label="计划名称">
          <el-input v-model="form.title" placeholder="例如：一周减脂训练"></el-input>
        </el-form-item>
        <el-form-item label="训练类型">
          <el-select v-model="form.type" placeholder="请选择类型">
            <el-option label="减脂" value="减脂"></el-option>
            <el-option label="增肌" value="增肌"></el-option>
            <el-option label="耐力" value="耐力"></el-option>
            <el-option label="塑形" value="塑形"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="难度等级">
          <el-select v-model="form.level" placeholder="选择难度">
            <el-option label="简单" value="简单"></el-option>
            <el-option label="中等" value="中等"></el-option>
            <el-option label="困难" value="困难"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="详细描述">
          <el-input type="textarea" v-model="form.content" rows="6" placeholder="写下你的训练步骤！"></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="submitPlan">提交发布</el-button>
          <el-button @click="goHome">返回首页</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import axios from 'axios'

const router = useRouter()
const form = ref({
  title: '',
  type: '',
  level: '',
  content: ''
})

// 提交发布
const submitPlan = async () => {
  const token = localStorage.getItem('token')
  if (!token) {
    ElMessage.warning("请先登录！")
    router.push("/login")
    return
  }
  try {
    const res = await axios.post(
      "http://127.0.0.1:3000/api/plans",
      form.value,
      {
        headers: {
          "Authorization": "Bearer " + token
        }
      }
    )
    console.log(res.data)
    if(res.data.code === 0){
      ElMessage.success("训练计划发布成功！")
      router.push("/planList")
    }else{
      ElMessage.error(res.data.message || "发布失败")
    }
  } catch (err) {
    console.log(err)
    ElMessage.error("请求异常！")
  }
}

// 返回首页
const goHome = () => {
  router.push("/home")
}
</script>

<style scoped>
.container{
  padding:30px;
}
.card{
  max-width:700px;
  margin:0 auto;
}
.card-header{
  font-size:18px;
  font-weight:bold;
}
</style>