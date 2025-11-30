// axios.config.ts
import axios from 'axios';

axios.defaults.baseURL = '/'; // tương đối → dùng proxy của Vite
axios.interceptors.request.use(config => {
  const token = localStorage.getItem('accessToken');
  if (token && config.headers) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
export default axios;
