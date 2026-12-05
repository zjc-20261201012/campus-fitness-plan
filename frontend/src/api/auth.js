import request from '@/utils/request'

// 注册
export function register(data) {
  return request.post('/auth/register', data)
}

// 登录
export function login(data) {
  return request.post('/auth/login', data)
}

// 获取当前登录用户信息（受保护接口，需带 Token）
export function fetchProfile() {
  return request.get('/auth/profile')
}
