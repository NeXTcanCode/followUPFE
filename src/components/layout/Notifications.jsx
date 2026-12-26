import {useQuery,useMutation,useQueryClient} from '@tanstack/react-query';
import {http} from '../../api/axiosInstance';
import {FiBell} from 'react-icons/fi';
export default function Notifications(){
  const cache=useQueryClient();
  const q=useQuery({queryKey:['notifications'],queryFn:()=>http.get('/notifications').then(r=>r.data),refetchInterval:60000});
  const read=useMutation({mutationFn:id=>http.patch('/notifications/'+id+'/read'),onSuccess:()=>cache.invalidateQueries({queryKey:['notifications']})});
  return <div className="dropdown"><button className="icon-btn" aria-label="Notifications" data-bs-toggle="dropdown"><FiBell/>{!!q.data?.length && <span className="notification-count">{q.data.length}</span>}</button>
  <div className="dropdown-menu dropdown-menu-end p-2"><strong className="px-2">Notifications</strong>
  {q.data?.length?q.data.map(n=><button className="dropdown-item text-wrap" key={n._id} onClick={()=>read.mutate(n._id)}>{n.message} · Mark read</button>):<p className="px-2 mb-0 text-muted">All caught up.</p>}</div></div>;
}
