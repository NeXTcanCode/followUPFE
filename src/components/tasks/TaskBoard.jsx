import {useState} from 'react';
import {FiSearch,FiCheckSquare,FiInbox,FiPlus,FiSun,FiClock,FiAlertCircle,FiCheckCircle} from 'react-icons/fi';
import TaskItem from './TaskItem';

const groups=['Today','Upcoming','Overdue','Done'];
const icons={Today:FiSun,Upcoming:FiClock,Overdue:FiAlertCircle,Done:FiCheckCircle};
function groupTask(task){
  if(task.status==='done') return 'Done';
  if(task.status==='overdue') return 'Overdue';
  const start=new Date(task.startTime);
  const today=new Date();
  if(start.toDateString()===today.toDateString()) return 'Today';
  return start<today?'Overdue':'Upcoming';
}
export default function TaskBoard({events,onSelect,onCreate}){
  const [filter,setFilter]=useState('All tasks');
  const [search,setSearch]=useState('');
  const grouped=Object.fromEntries(groups.map(g=>[g,events.filter(e=>groupTask(e)===g)]));
  const matches=e=>e.title.toLowerCase().includes(search.trim().toLowerCase());
  const visibleGroups=(filter==='All tasks'?groups:[filter]).filter(g=>grouped[g].some(matches));
  return <section className="task-board panel">
    <div className="task-board-heading"><div className="section-icon"><FiCheckSquare/></div>
      <div><h2>Task list</h2><p>Review and manage your work</p></div></div>
    <div className="task-tools">
      <div className="task-filters" role="group" aria-label="Filter tasks">
        {['All tasks',...groups].map(g=><button type="button" key={g} className={filter===g?'active':''} aria-pressed={filter===g} onClick={()=>setFilter(g)}>
          {g}<span>{g==='All tasks'?events.length:grouped[g].length}</span></button>)}
      </div>
      <label className="task-search"><FiSearch aria-hidden="true"/><input placeholder="Search tasks" aria-label="Search tasks" value={search} onChange={e=>setSearch(e.target.value)}/></label>
    </div>
    {visibleGroups.length?visibleGroups.map(g=>{
      const Icon=icons[g];
      return <div className="task-group" key={g}><h3 className={'task-group-title group-'+g.toLowerCase()}><Icon/> {g} <span>{grouped[g].filter(matches).length}</span></h3>
        {grouped[g].filter(matches).map(e=><TaskItem key={e._id} event={e} onSelect={onSelect}/>)}</div>;
    }):<div className="task-empty">
      <div className="task-empty-art" aria-hidden="true"><div className="task-empty-sheet"><i/><i/><i/></div><span><FiCheckSquare/></span></div>
      <strong>{search?'No matching tasks':filter==='All tasks'?'Your task list is clear':'No '+filter.toLowerCase()+' tasks'}</strong>
      <p>{search?'Try a different search.':filter==='All tasks'?'Add a task to start planning your next steps.':'Tasks in this category will appear here.'}</p>
      {!search && <button className="btn btn-outline-primary" onClick={onCreate}><FiPlus/> Add a task</button>}
    </div>}
  </section>;
}
