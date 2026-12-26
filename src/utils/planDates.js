export function dayKey(value,timezone){
  const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{
    timeZone:timezone,year:'numeric',month:'2-digit',day:'2-digit'
  }).formatToParts(new Date(value)).filter(p=>p.type!=='literal').map(p=>[p.type,p.value]));
  return parts.year+'-'+parts.month+'-'+parts.day;
}
export function taskGroup(task,timezone,now=new Date()){
  if(task.status==='done') return 'Done';
  if(task.status==='overdue') return 'Overdue';
  const day=dayKey(task.startTime,timezone), today=dayKey(now,timezone);
  if(day===today) return 'Today';
  return day<today?'Overdue':'Upcoming';
}
export function upcomingMeetings(events,now=new Date()){
  return events.filter(e=>e.type==='meeting' && e.status!=='cancelled' && e.status!=='done' &&
    +new Date(e.startTime)>=+now).sort((a,b)=>+new Date(a.startTime)-+new Date(b.startTime));
}
