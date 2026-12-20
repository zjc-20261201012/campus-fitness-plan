import request from '@/utils/request';

export const getPlans = (params) => request.get('/plans', { params });
export const getPlanDetail = (id) => request.get(`/plans/${id}`);
export const createPlan = (data) => request.post('/plans', data);
export const updatePlan = (id, data) => request.put(`/plans/${id}`, data);
export const deletePlan = (id) => request.delete(`/plans/${id}`);
export const changePlanStatus = (id, action) => request.patch(`/plans/${id}/status`, { action });
export const auditPlan = (id, data) => request.patch(`/plans/${id}/audit`, data);
export const toggleLike = (id) => request.post(`/plans/${id}/like`);
export const toggleCollect = (id) => request.post(`/plans/${id}/collect`);

export const exportPlans = (params) =>
  request.get('/plans/export', { params, responseType: 'blob' });

export const uploadImage = (file) => {
  const form = new FormData();
  form.append('file', file);
  return request.post('/upload', form, { headers: { 'Content-Type': 'multipart/form-data' } });
};
