import {useMutation,useQueryClient} from '@tanstack/react-query';
import {FiEdit2,FiCalendar} from 'react-icons/fi';
import {format} from 'date-fns';
import {updateEvent} from '../../api/events.api';
import {toast} from 'react-toastify';
import {errorMessage} from '../../utils';
export default function TaskItem({event,onSelect}){
  const cache=useQueryClient();
  const mutation=useMutation({mutationFn:()=>updateEvent(event._id,{status:event.status==='done'?'pending':'done'}),
    onSuccess:()=>cache.invalidateQueries(),onError:e=>toast.error(errorMessage(e))});
  const done=event.status==='done';
  return <article className={'task-row'+(done?' task-done':'')}>
    <input type="checkbox" className="task-checkbox" aria-label={'Complete '+event.title} checked={done} onChange={()=>mutation.mutate()} disabled={mutation.isPending}/>
    <div className="task-row-main"><button className="task-title" onClick={()=>onSelect(event)}>{event.title}</button>
      <div className="task-meta"><span><FiCalendar/> {format(new Date(event.startTime),'d MMM, h:mm a')}</span></div></div>
    <span className={'task-priority priority-'+event.priority}>{event.priority} priority</span>
    <button className="task-edit" aria-label={'Edit '+event.title} onClick={()=>onSelect(event)}><FiEdit2/></button>
  </article>;
}
