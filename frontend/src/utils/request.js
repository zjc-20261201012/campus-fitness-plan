import axios from 'axios'

const request = axios.create({
  baseURL: 'http://127.0.0.1:3000', // 后端地址！别写错！
  timeout: 5000
})

// 请求拦截：自动带上token
request.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// 响应拦截
request.interceptors.response.use(
  res => {
    return res.data
  },
  err => {
    console.log('请求失败：', err)
    return Promise.reject(err)
  }
)

export default request