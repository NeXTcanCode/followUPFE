import {Link} from 'react-router-dom';
import {FiCalendar,FiClock,FiMapPin,FiX,FiArrowUpRight} from 'react-icons/fi';
import {useAuthStore} from '../../store/authStore';

export default function ScheduleAnswer({answer,onClose}){
  const timezone=useAuthStore(s=>s.user?.timezone)||'Asia/Kolkata';
  const formatDate=value=>new Intl.DateTimeFormat('en-IN',{timeZone:timezone,weekday:'short',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}).format(new Date(value));
  return <section className="schedule-answer" aria-label="Schedule results" aria-live="polite">
    <header><span className="capture-confirm-icon"><FiCalendar/></span><div><h2>Your {answer.label} schedule</h2>
      <p>{answer.events.length?answer.events.length+' plans found':'No matching plans found'}</p></div>
      <button type="button" className="schedule-answer-close" aria-label="Close schedule results" onClick={onClose}><FiX/></button></header>
    {answer.detail && <p className="schedule-empty">{answer.message}</p>}
    {answer.events.length>0?<ul>{answer.events.map(event=><li key={event._id}>
      <span className={'schedule-type-dot '+event.type}/><div><strong>{event.title}</strong>
        <small><FiClock/> {formatDate(event.startTime)} {event.location && <><FiMapPin/> {event.location}</>}</small></div>
      <span className="schedule-type">{event.type}</span>
    </li>)}</ul>:<p className="schedule-empty">Your schedule is clear for this period.</p>}
    <Link to="/calendar">Open calendar <FiArrowUpRight/></Link>
  </section>;
}
