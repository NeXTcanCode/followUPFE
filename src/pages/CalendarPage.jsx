import {useQuery} from '@tanstack/react-query';
import {useState} from 'react';
import {FiCalendar,FiPlus} from 'react-icons/fi';
import {listEvents} from '../api/events.api';
import CalendarView from '../components/calendar/CalendarView';
import EventEditor from '../components/calendar/EventEditor';
import Spinner from '../components/common/Spinner';
export default function CalendarPage(){
  const query=useQuery({queryKey:['events'],queryFn:listEvents});
  const [selected,setSelected]=useState(null);
  const create=date=>setSelected({new:true,startTime:date||new Date()});
  return <div className="calendar-page">
    <div className="calendar-page-heading"><div><div className="calendar-eyebrow"><FiCalendar/> WORKSPACE</div>
      <h1>Calendar</h1><p>Plan your time and keep every commitment in view.</p></div>
      <button className="btn btn-primary calendar-new-btn" onClick={()=>create()}><FiPlus/> New event</button></div>
    <section className="panel calendar-panel">{query.isLoading?<Spinner/>:query.isError?<p className="text-danger" role="alert">Could not load calendar.</p>:
      <CalendarView events={query.data||[]} onSelect={setSelected} onCreate={create}/>}</section>
    {selected && <EventEditor event={selected.new?null:selected} initialStart={selected.new?selected.startTime:undefined} onClose={()=>setSelected(null)}/>}
  </div>;
}
