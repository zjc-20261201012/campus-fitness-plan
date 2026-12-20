import axios from 'axios';
import { ElMessage } from 'element-plus';

/**
 * 统一的 axios 实例
 * - 自动携带 JWT
 * - 统一解包 { code, message, data }
 * - 统一错误提示（401 直接回登录页）
 */
const request = axios.create({
  baseURL: '/api',
  timeout: 15000,
});

request.interceptors.request.use((config) => {
  const token = localStorage.getItem('cf_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

request.interceptors.response.use(
  (response) => {
    // 文件下载（blob）直接返回原始响应
    if (response.config.responseType === 'blob') return response;

    const body = response.data;
    if (body && typeof body === 'object' && 'code' in body) {
      if (body.code === 0) return body.data;
      if (!response.config.silent) ElMessage.error(body.message || '请求失败');
      return Promise.reject(new Error(body.message || '请求失败'));
    }
    return body;
  },
  (error) => {
    const status = error.response?.status;
    const message = error.response?.data?.message || '网络异常，请检查后端服务是否启动';

    if (status === 401) {
      localStorage.removeItem('cf_token');
      localStorage.removeItem('cf_user');
      ElMessage.warning('登录已过期，请重新登录');
      if (!location.pathname.startsWith('/login')) {
        location.replace(`/login?redirect=${encodeURIComponent(location.pathname)}`);
      }
      return Promise.reject(error);
    }

    if (!error.config?.silent) ElMessage.error(message);
    return Promise.reject(error);
  }
);

export default request;
