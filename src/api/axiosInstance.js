import axios from 'axios';
import {useAuthStore} from '../store/authStore';
export const http=axios.create({baseURL:'/api',withCredentials:true});
let refreshing;
http.interceptors.request.use(config=>{
  const token=useAuthStore.getState().token;
  if(token) config.headers.Authorization='Bearer '+token;
  return config;
});
http.interceptors.response.use(r=>r,async error=>{
  const config=error.config;
  if(error.response?.status===401 && config && !config._retry && !config.url.startsWith('/auth/')) {
    config._retry=true;
    try {
      refreshing ||= axios.post('/api/auth/refresh',{}, {withCredentials:true}).then(r=>{
        useAuthStore.getState().setSession(r.data); return r.data.accessToken;
      }).finally(()=>{refreshing=null;});
      const token=await refreshing;
      config.headers.Authorization='Bearer '+token;
      return http(config);
    } catch { useAuthStore.getState().clear(); }
  }
  return Promise.reject(error);
});
