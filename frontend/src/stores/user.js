import { defineStore } from 'pinia'
import { login as loginApi, register as registerApi, fetchProfile } from '@/api/auth'

// 本地持久化 Key（无额外持久化插件，直接用 localStorage 兜底）
const TOKEN_KEY = 'campus_fitness_token'
const USER_KEY = 'campus_fitness_user'

function readStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

/**
 * 用户登录态 store
 * state: token / user(含 role: student | admin)
 * actions: login / register / fetchUserProfile / logout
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
  },

  actions: {
    setToken(token) {
      this.token = token
      if (token) {
        localStorage.setItem(TOKEN_KEY, token)
      } else {
        localStorage.removeItem(TOKEN_KEY)
      }
    },

    setUser(user) {
      this.user = user
      if (user) {
        localStorage.setItem(USER_KEY, JSON.stringify(user))
      } else {
        localStorage.removeItem(USER_KEY)
      }
    },

    async login(payload) {
      const res = await loginApi(payload)
      // 后端统一返回格式：{ code, message, data: { token, user } }
      const data = res?.data ?? res
      const token = data?.token
      const user = data?.user ?? {}
      if (!token) throw new Error('登录返回缺少 Token')
      this.setToken(token)
      this.setUser(user)
      return data
    },

    async register(payload) {
      return await registerApi(payload)
    },

    // 登录后拉取当前用户信息，刷新角色/菜单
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
