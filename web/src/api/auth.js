import request from '@/utils/request';

export const login = (data) => request.post('/auth/login', data, { silent: true });
export const register = (data) => request.post('/auth/register', data, { silent: true });
export const getProfile = () => request.get('/auth/profile');
export const updateProfile = (data) => request.put('/auth/profile', data);
export const changePassword = (data) => request.put('/auth/password', data);
