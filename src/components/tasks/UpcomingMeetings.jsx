import {FiCalendar,FiClock,FiArrowUpRight} from 'react-icons/fi';
import {Link} from 'react-router-dom';
import {useAuthStore} from '../../store/authStore';
import {upcomingMeetings} from '../../utils/planDates';

export default function UpcomingMeetings({events,onSelect}){
  const timezone=useAuthStore(s=>s.user?.timezone)||'Asia/Kolkata';
  const meetings=upcomingMeetings(events);
  const date=new Intl.DateTimeFormat('en-IN',{timeZone:timezone,weekday:'short',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});
  return <section className="panel upcoming-meetings">
    <div className="task-board-heading"><div className="section-icon"><FiCalendar/></div>
      <div><h2>Upcoming meetings <span className="meeting-count">{meetings.length}</span></h2>
        <p>Meetings on your calendar are tracked separately from tasks.</p></div>
      <Link to="/calendar">Calendar <FiArrowUpRight/></Link>
    </div>
    {meetings.length?<ul>{meetings.slice(0,5).map(e=><li key={e._id}>
      <button type="button" onClick={()=>onSelect(e)}><span><strong>{e.title}</strong>
        <small><FiClock/> {date.format(new Date(e.startTime))}</small></span><FiArrowUpRight/></button>
    </li>)}</ul>:<p className="schedule-empty">No upcoming meetings scheduled.</p>}
    {meetings.length>5 && <p className="schedule-empty">View the calendar for all {meetings.length} meetings.</p>}
  </section>;
}
