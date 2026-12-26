function parts(value,timezone){
  return Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:timezone,year:'numeric',month:'2-digit',day:'2-digit',
    hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date(value))
    .filter(p=>p.type!=='literal').map(p=>[p.type,p.value]));
}
const datePart=p=>p.year+'-'+p.month+'-'+p.day;
const timePart=p=>p.hour+':'+p.minute;
function wallStamp(p){return Date.parse(datePart(p)+'T'+timePart(p)+':00Z');}
export function resolvePlanChanges(changes,event,timezone){
  const {localTime,localDate,...result}=changes||{};
  if(localTime || localDate){
    const current=parts(event.startTime,timezone);
    const targetDate=localDate||datePart(current), targetTime=localTime||timePart(current);
    const wall=Date.parse(targetDate+'T'+targetTime+':00Z');
    let instant=wall;
    for(let i=0;i<4;i++) instant=wall-(wallStamp(parts(instant,timezone))-instant);
    const check=parts(instant,timezone);
    if(datePart(check)!==targetDate || timePart(check)!==targetTime) throw new Error('That local date or time is unavailable. Choose another time.');
    result.startTime=new Date(instant).toISOString();
  }
  if(result.startTime && result.endTime===undefined && event.endTime){
    result.endTime=new Date(+new Date(result.startTime)+(+new Date(event.endTime)-+new Date(event.startTime))).toISOString();
  }
  const end=result.endTime===undefined?event.endTime:result.endTime;
  if(end && +new Date(end)<=+new Date(result.startTime||event.startTime)) throw new Error('End must be after start.');
  return result;
}
export function mergePlanChanges(previous,next){
  const result={...previous,...next};
  if(next.localTime || next.localDate) delete result.startTime;
  if(next.startTime){delete result.localTime;delete result.localDate;}
  return result;
}
