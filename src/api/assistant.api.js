import {http} from './axiosInstance';
import {useCalendarContextStore} from '../store/calendarContextStore';
import {useAuthStore} from '../store/authStore';
export const parseMessage=(text,source,history=[])=>{
  const saved=useCalendarContextStore.getState();
  const owner=useAuthStore.getState().user?.id;
  const context=saved.owner===owner?saved.context:undefined;
  return http.post('/assistant/message',{text,source,history,context:context||undefined}).then(r=>r.data);
};
export const reviewReply=text=>http.post('/assistant/review',{text}).then(r=>r.data.action);
export const manageReply=(text,plan)=>http.post('/assistant/manage-reply',{
  text,operation:plan.operation,selected:plan.selected??null,changes:plan.changes,
  events:plan.events.map(({title,type,startTime})=>({title,type,startTime}))
}).then(r=>r.data);
