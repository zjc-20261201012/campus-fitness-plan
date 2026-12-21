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
    const serverMessage = error.response?.data?.message;
    const silent = error.config?.silent;

    if (status === 401) {
      localStorage.removeItem('cf_token');
      localStorage.removeItem('cf_user');
      ElMessage.warning('登录已过期，请重新登录');
      if (!location.pathname.startsWith('/login')) {
        location.replace(`/login?redirect=${encodeURIComponent(location.pathname)}`);
      }
      return Promise.reject(error);
    }

    if (!silent) {
      // 按失败类型给出可执行的提示，避免把「后端没启动」也提示成网络异常
      if (!error.response) {
        ElMessage.error(
          error.code === 'ECONNABORTED'
            ? '请求超时，请稍后重试'
            : '无法连接服务器，请确认后端（3000 端口）已启动'
        );
      } else if (status === 403) {
        ElMessage.error(serverMessage || '没有权限执行该操作');
      } else if (status === 404) {
        ElMessage.error(serverMessage || '请求的内容不存在或已被删除');
      } else if (status >= 500) {
        ElMessage.error(serverMessage || '服务器开小差了，请稍后重试');
      } else {
        ElMessage.error(serverMessage || '请求失败，请检查填写内容');
      }
    }

    return Promise.reject(error);
  }
);

export default request;
