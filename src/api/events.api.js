import {http} from './axiosInstance';
export const listEvents=()=>http.get('/events').then(r=>r.data);
export const createEvent=data=>http.post('/events',data).then(r=>r.data);
export const updateEvent=(id,data)=>http.patch('/events/'+id,data).then(r=>r.data);
export const deleteEvent=id=>http.delete('/events/'+id);
