import {http} from './axiosInstance';
export const exportData=(format,range,dates={})=>http.get('/export',{params:{format,range,...dates},responseType:'blob'}).then(r=>r.data);
export const deleteRange=(range,dryRun=false,dates={})=>http.delete('/events',{params:{range,dryRun,...dates}}).then(r=>r.data);
