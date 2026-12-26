import {FiCalendar} from 'react-icons/fi';
import {Link} from 'react-router-dom';
import EventCard from '../calendar/EventCard';
export default function DailyDigest({events,onSelect}){
  return <section className="panel dashboard-panel">
    <div className="section-heading"><div className="section-icon"><FiCalendar/></div><div><h2>Today’s agenda</h2><p>Your upcoming schedule</p></div>
      <Link className="section-link" to="/calendar">Calendar ↗</Link></div>
    {events.length?events.map(e=><button className="event-button" key={e._id} onClick={()=>onSelect(e)}><EventCard event={e}/></button>):
      <div className="dashboard-empty"><div className="empty-icon"><FiCalendar/></div><strong>Your day is clear</strong>
        <p>No events scheduled for today. Use quick capture to add one.</p></div>}
  </section>;
}
