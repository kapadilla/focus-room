import { post } from './api-client.js';

const register = async ({ username, email, password }) => {
  const data = await post('/auth/register', { username, email, password });
  sessionStorage.setItem('token', data.token);
  return data;
};

const login = async ({ email, password }) => {
  const data = await post('/auth/login', { email, password });
  sessionStorage.setItem('token', data.token);
  return data;
};

const logout = async () => {
  await post('/auth/logout');
  sessionStorage.removeItem('token');
  sessionStorage.removeItem('user');
};

export { register, login, logout };