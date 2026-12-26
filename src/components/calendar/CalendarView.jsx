import {useState} from 'react';
import {Calendar,dateFnsLocalizer} from 'react-big-calendar';
import {format,parse,startOfWeek,getDay} from 'date-fns';
import {enIN} from 'date-fns/locale';
import {FiChevronLeft,FiChevronRight,FiCalendar} from 'react-icons/fi';
import 'react-big-calendar/lib/css/react-big-calendar.css';

const localizer=dateFnsLocalizer({format,parse,startOfWeek:date=>startOfWeek(date,{locale:enIN}),getDay,locales:{'en-IN':enIN}});
const viewLabels={month:'Month',week:'Week',day:'Day',agenda:'Agenda'};

function CalendarToolbar({label,view,views,onNavigate,onView}){
  return <div className="calendar-toolbar">
    <div className="calendar-period"><div className="calendar-arrows">
      <button type="button" aria-label="Previous period" onClick={()=>onNavigate('PREV')}><FiChevronLeft/></button>
      <button type="button" aria-label="Next period" onClick={()=>onNavigate('NEXT')}><FiChevronRight/></button>
    </div><div className="calendar-period-label"><FiCalendar aria-hidden="true"/><strong>{label}</strong></div>
    <button className="calendar-today-btn" type="button" onClick={()=>onNavigate('TODAY')}>Today</button></div>
    <div className="calendar-views" role="group" aria-label="Calendar view">
      {views.map(v=><button type="button" key={v} className={v===view?'selected':''} aria-pressed={v===view} onClick={()=>onView(v)}>{viewLabels[v]||v}</button>)}
    </div>
  </div>;
}

export default function CalendarView({events,onSelect,onCreate}){
  const [view,setView]=useState(()=>window.innerWidth<768?'agenda':'week');
  const [date,setDate]=useState(()=>new Date());
  const items=events.map(e=>({...e,start:new Date(e.startTime),end:e.endTime?new Date(e.endTime):new Date(+new Date(e.startTime)+30*60000)}));
  return <div className="calendar-wrap modern-calendar">
    <div className="calendar-legend" aria-label="Event types">
      {['meeting','task','reminder'].map(type=><span key={type}><i className={'legend-dot '+type}/>{viewLabels[type]||type[0].toUpperCase()+type.slice(1)}</span>)}
    </div>
    <Calendar localizer={localizer} culture="en-IN" events={items} startAccessor="start" endAccessor="end"
      date={date} onNavigate={setDate} view={view} onView={setView}
      views={['month','week','day','agenda']} components={{toolbar:CalendarToolbar}}
      selectable onSelectSlot={slot=>onCreate?.(slot.start)} onSelectEvent={onSelect}
      eventPropGetter={event=>({className:'calendar-event-'+event.type})}
      scrollToTime={new Date(2026,0,1,8,0,0)} style={{height:view==='month'?560:620}}/>
  </div>;
}
