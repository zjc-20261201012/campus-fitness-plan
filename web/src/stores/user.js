import { defineStore } from 'pinia';
import * as authApi from '@/api/auth';

const TOKEN_KEY = 'cf_token';
const USER_KEY = 'cf_user';

function readUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || 'null');
  } catch (err) {
    return null;
  }
}

export const useUserStore = defineStore('user', {
  state: () => ({
    token: localStorage.getItem(TOKEN_KEY) || '',
    user: readUser(),
  }),
  getters: {
    isLoggedIn: (state) => Boolean(state.token),
    isAdmin: (state) => state.user?.role === 'admin',
    displayName: (state) => state.user?.nickname || state.user?.username || '同学',
  },
  actions: {
    setSession({ token, user }) {
      this.token = token;
      this.user = user;
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    },
    async login(payload) {
      const data = await authApi.login(payload);
      this.setSession(data);
      return data;
    },
    async register(payload) {
      const data = await authApi.register(payload);
      this.setSession(data);
      return data;
    },
    async refreshProfile() {
      const data = await authApi.getProfile();
      this.user = { ...this.user, ...data };
      localStorage.setItem(USER_KEY, JSON.stringify(this.user));
      return data;
    },
    updateLocalUser(patch) {
      this.user = { ...this.user, ...patch };
      localStorage.setItem(USER_KEY, JSON.stringify(this.user));
    },
    logout() {
      this.token = '';
      this.user = null;
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    },
  },
});
