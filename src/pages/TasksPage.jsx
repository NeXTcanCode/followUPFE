import {useQuery} from '@tanstack/react-query';
import {useState} from 'react';
import {FiCheckSquare,FiPlus,FiTarget} from 'react-icons/fi';
import {listEvents} from '../api/events.api';
import TaskBoard from '../components/tasks/TaskBoard';
import UpcomingMeetings from '../components/tasks/UpcomingMeetings';
import EventEditor from '../components/calendar/EventEditor';
import CaptureBar from '../components/assistant/CaptureBar';
import Spinner from '../components/common/Spinner';
export default function TasksPage(){
  const query=useQuery({queryKey:['events'],queryFn:listEvents});
  const [selected,setSelected]=useState(null);
  const tasks=(query.data||[]).filter(e=>e.type==='task' && e.status!=='cancelled');
  const done=tasks.filter(e=>e.status==='done').length;
  const percent=tasks.length?Math.round(done/tasks.length*100):0;
  return <div className="tasks-page">
    <section className="tasks-hero">
      <div className="tasks-hero-copy"><div className="tasks-kicker"><FiCheckSquare/> TASK WORKSPACE</div>
        <h1>Tasks</h1><p>Organise your priorities and keep your momentum going.</p>
        <button className="task-create-btn" onClick={()=>setSelected({new:true})}><FiPlus/> New task</button></div>
      <div className="task-progress" aria-label={query.isLoading||query.isError?'Task progress unavailable':percent+' percent completed'}>
        <div className="progress-ring" style={{'--progress':percent+'%'}}><span>{query.isLoading||query.isError?'—':percent+'%'}</span></div>
        <div><strong><FiTarget/> Completion</strong><small>{query.isLoading||query.isError?'Loading progress':done+' of '+tasks.length+' tasks done'}</small></div>
      </div>
    </section>
    <CaptureBar compact/>
    {query.isLoading?<Spinner/>:query.isError?<p className="text-danger" role="alert">Could not load tasks.</p>:
      <><TaskBoard events={tasks} onSelect={setSelected} onCreate={()=>setSelected({new:true})}/>
        <UpcomingMeetings events={query.data||[]} onSelect={setSelected}/></>}
    {selected && <EventEditor kind="task" event={selected.new?null:selected} onClose={()=>setSelected(null)}/>}
  </div>;
}
