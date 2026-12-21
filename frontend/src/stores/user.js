import { defineStore } from 'pinia'
import { login as loginApi, register as registerApi, fetchProfile } from '@/api/auth'

// 登录态持久化 Key（token + 用户信息）
const TOKEN_KEY = 'cf_token'
const USER_KEY = 'cf_user'

function readStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

/**
 * 用户登录态：token 持久化到 localStorage，刷新页面不掉线
 */
export const useUserStore = defineStore('user', {
  state: () => ({
    token: localStorage.getItem(TOKEN_KEY) || '',
    user: readStoredUser(),
  }),

  getters: {
    isLoggedIn: (state) => Boolean(state.token),
    role: (state) => state.user?.role || '',
    isAdmin: (state) => state.user?.role === 'admin',
    username: (state) => state.user?.username || '',
    nickname: (state) => state.user?.nickname || state.user?.username || '',
    userId: (state) => state.user?.id || 0,
  },

  actions: {
    setToken(token) {
      this.token = token || ''
      if (token) localStorage.setItem(TOKEN_KEY, token)
      else localStorage.removeItem(TOKEN_KEY)
    },

    setUser(user) {
      this.user = user || null
      if (user) localStorage.setItem(USER_KEY, JSON.stringify(user))
      else localStorage.removeItem(USER_KEY)
    },

    // 登录：后端返回 { token, user }
    async login(payload) {
      const res = await loginApi(payload)
      const data = res?.data ?? res
      if (!data?.token) throw new Error('登录返回缺少 Token')
      this.setToken(data.token)
      this.setUser(data.user)
      return data
    },

    // 注册成功即自动登录，无需再跳登录页
    async register(payload) {
      const res = await registerApi(payload)
      const data = res?.data ?? res
      if (data?.token) {
        this.setToken(data.token)
        this.setUser(data.user)
      }
      return data
    },

    // 拉取当前用户信息，刷新角色与菜单
    async fetchUserProfile() {
      const res = await fetchProfile()
      const data = res?.data ?? res
      this.setUser(data)
      return data
    },

    logout() {
      this.setToken('')
      this.setUser(null)
    },
  },
})
