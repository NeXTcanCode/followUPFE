import {http} from './axiosInstance';
export const login=data=>http.post('/auth/login',data).then(r=>r.data);
export const signup=data=>http.post('/auth/signup',data).then(r=>r.data);
export const logout=()=>http.post('/auth/logout');
