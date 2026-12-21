import axios from 'axios'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'

// 统一的 axios 实例
const request = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 10000,
})

// 请求拦截器：自动携带 Token
request.interceptors.request.use(
  (config) => {
    const userStore = useUserStore()
    if (userStore.token) {
      config.headers.Authorization = `Bearer ${userStore.token}`
    }
    return config
  },
  (error) => Promise.reject(error),
)

// 响应拦截器：统一解包返回格式、处理 401 与错误提示
request.interceptors.response.use(
  (response) => {
    const res = response.data
    // 后端统一返回格式：{ code, message, data }
    if (res && typeof res === 'object' && 'code' in res) {
      if (res.code === 0 || res.code === 200) {
        return res
      }
      ElMessage.error(res.message || '请求失败')
      return Promise.reject(new Error(res.message || '请求失败'))
    }
    return res
  },
  (error) => {
    const status = error.response?.status
    const message = error.response?.data?.message || error.message || '网络异常'

    if (status === 401) {
      // 未登录或 Token 失效：清空登录态并跳登录页
      const userStore = useUserStore()
      userStore.logout()
      ElMessage.error('登录已失效，请重新登录')
      // 避免在登录页重复跳转
      if (window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
    } else if (!error.response) {
      // 请求没拿到响应：后端未启动、端口不通或超时
      ElMessage.error(error.code === 'ECONNABORTED' ? '请求超时，请稍后重试' : '无法连接服务器，请确认后端已启动')
    } else if (status === 403) {
      ElMessage.error(message || '没有权限执行该操作')
    } else if (status === 404) {
      ElMessage.error(message || '请求的内容不存在或已被删除')
    } else {
      ElMessage.error(message)
    }

    return Promise.reject(error)
  },
)

export default request
