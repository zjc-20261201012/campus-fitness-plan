import request from '@/utils/request'

// 注册
export const registerUser = (data) => {
  return request.post('/api/auth/register', data)
}

// 登录
export const loginUser = (data) => {
  return request.post('/api/auth/login', data)
}