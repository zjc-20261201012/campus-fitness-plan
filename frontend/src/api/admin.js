import request from '@/utils/request';

export const getUsers = (params) => request.get('/admin/users', { params });
export const toggleUserStatus = (id) => request.patch(`/admin/users/${id}/status`);
export const getOverview = () => request.get('/admin/stats/overview');
export const getCharts = () => request.get('/admin/stats/charts');
