<template>
  <div class="container">
    <el-card class="card">
      <template #header>
        <div class="card-header">
          <span>🏋️ 全部健身训练计划</span>
          <el-button @click="goHome">返回首页</el-button>
        </div>
      </template>
      <el-empty v-if="planList.length === 0" description="暂时还没有训练计划！"></el-empty>
      <el-row :gutter="20">
        <el-col :span="12" v-for="item in planList" :key="item.id">
          <el-card class="plan-card" shadow="hover">
            <h3>{{item.title}}</h3>
            <el-tag>{{item.type}}</el-tag>
            <el-tag type="success">{{item.level}}</el-tag>
            <p class="content">{{item.content}}</p >
            <div class="btn-group">
              <el-button @click="likePlan(item.id)">👍 点赞({{ item.likeNum || 0 }})</el-button>
              <el-button @click="collectPlan(item.id)">⭐ 收藏({{ item.collectNum || 0 }})</el-button>
              <el-button size="small" type="danger" @click="delPlan(item.id)">删除</el-button>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import axios from 'axios'

const router = useRouter()
const planList = ref([])
// 页面刚打开就读取token！
let token = localStorage.getItem('token')

// 获取全部计划
const getAllPlan = async () => {
  token = localStorage.getItem('token')
  if(!token){
    ElMessage.warning("请先登录！")
    router.push("/login")
    return
  }
  try {
    const res = await axios.get("http://127.0.0.1:3000/api/plans",{
      headers:{
        "Authorization":"Bearer "+token
      }
    })
    console.log("拿到后端原始数据：",res.data)
    if(res.data.code ===0){
      planList.value = res.data.data
    }else{
      ElMessage.error(res.data.message)
    }
  } catch (err) {
    ElMessage.error("加载计划失败！")
    console.log("获取列表报错：",err)
  }
}

//点赞
const likePlan = async (pid) => {
  token = localStorage.getItem('token')
  try{
    const res = await axios.post(`http://127.0.0.1:3000/api/plans/${pid}/like`,{},{
      headers:{Authorization:"Bearer "+token}
    })
    if(res.data.code ===0){
      ElMessage.success("点赞成功！")
      getAllPlan()
    }else{
      ElMessage.error(res.data.message)
    }
  }catch(err){
    console.log(err)
    ElMessage.error("点赞失败")
  }
}

//收藏
const collectPlan = async (pid) => {
  token = localStorage.getItem('token')
  try{
    const res = await axios.post(`http://127.0.0.1:3000/api/plans/${pid}/collect`,{},{
      headers:{Authorization:"Bearer "+token}
    })
    if(res.data.code ===0){
      ElMessage.success("收藏成功！")
      getAllPlan()
    }else{
      ElMessage.error(res.data.message)
    }
  }catch(err){
    console.log(err)
    ElMessage.error("收藏失败")
  }
}

//删除
const delPlan = async (pid) => {
  token = localStorage.getItem('token')
  try{
    const res = await axios.delete(`http://127.0.0.1:3000/api/plans/${pid}`,{
      headers:{Authorization:"Bearer "+token}
    })
    if(res.data.code ===0){
      ElMessage.success("删除成功！")
      getAllPlan()
    }else{
      ElMessage.error(res.data.message)
    }
  }catch(err){
    console.log(err)
    ElMessage.error("删除失败")
  }
}

//返回首页
const goHome = () => {
  router.push("/home")
}

//页面挂载自动加载列表！！
onMounted(()=>{
  getAllPlan()
})
</script>

<style scoped>
.container{
  padding:30px;
}
.card-header{
  display:flex;
  justify-content:space-between;
  align-items:center;
  font-size:18px;
  font-weight:bold;
}
.plan-card{
  margin:15px 0;
}
.content{
  margin:10px 0;
  color:#666;
}
.btn-group{
  margin-top:12px;
}
</style>