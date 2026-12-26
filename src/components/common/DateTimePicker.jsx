import {useEffect,useId,useLayoutEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {addDays,addMonths,format,isSameDay,isSameMonth,parseISO,startOfMonth,startOfWeek,subMonths} from 'date-fns';
import {FiCalendar,FiClock,FiChevronLeft,FiChevronRight,FiChevronDown,FiChevronUp,FiCheck,FiX} from 'react-icons/fi';
import './DateTimePicker.css';

const pad=n=>String(n).padStart(2,'0');
const months=Array.from({length:12},(_,i)=>format(new Date(2024,i,1),'MMM'));
const weekdays=['M','T','W','T','F','S','S'];

export default function DateTimePicker({value='',onChange,mode='datetime',label='Date and time',required=false}){
  const id=useId(), trigger=useRef(null), popup=useRef(null);
  const [open,setOpen]=useState(false),[selected,setSelected]=useState(new Date()),[month,setMonth]=useState(new Date());
  const [hour,setHour]=useState(9),[minute,setMinute]=useState(0),[period,setPeriod]=useState('AM');
  const [view,setView]=useState('days'),[timePart,setTimePart]=useState(''),[position,setPosition]=useState({});
  const hasDate=mode!=='time', hasTime=mode!=='date';
  function show(){
    const now=new Date();
    const parsed=mode==='time' ? parseISO('2000-01-01T'+(value||'09:00')) : value ? parseISO(value) : now;
    const d=Number.isNaN(+parsed)?now:parsed;
    setSelected(d);setMonth(startOfMonth(d));setHour(d.getHours()%12||12);
    setMinute(d.getMinutes());setPeriod(d.getHours()>=12?'PM':'AM');setView('days');setTimePart('');setOpen(true);
  }
  function close(){setOpen(false);trigger.current?.focus();}
  function apply(){
    const h=hour%12+(period==='PM'?12:0);
    const result=mode==='date'?format(selected,'yyyy-MM-dd'):mode==='time'?pad(h)+':'+pad(minute):
      format(selected,'yyyy-MM-dd')+'T'+pad(h)+':'+pad(minute);
    onChange(result);close();
  }
  useLayoutEffect(()=>{
    if(!open) return;
    const place=()=>{
      const a=trigger.current?.getBoundingClientRect(), p=popup.current?.getBoundingClientRect();
      if(!a || !p) return;
      const margin=12, left=Math.max(margin,Math.min(a.left,window.innerWidth-p.width-margin));
      const below=a.bottom+8, above=a.top-p.height-8;
      const top=below+p.height<=window.innerHeight-margin?below:above>=margin?above:Math.max(margin,(window.innerHeight-p.height)/2);
      setPosition({left,top,visibility:'visible'});
    };
    place();window.addEventListener('resize',place);window.addEventListener('scroll',place,true);
    return ()=>{window.removeEventListener('resize',place);window.removeEventListener('scroll',place,true);};
  },[open,view,timePart]);
  useEffect(()=>{
    if(!open) return;
    popup.current?.focus();
    const pointer=e=>{if(!popup.current?.contains(e.target) && !trigger.current?.contains(e.target)) setOpen(false);};
    const key=e=>{
      if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close();return;}
      if(e.key==='Tab'){
        const items=Array.from(popup.current.querySelectorAll('button:not([disabled])'));
        if(!items.length) return;
        if(e.shiftKey && (document.activeElement===items[0] || document.activeElement===popup.current)){
          e.preventDefault();items.at(-1).focus();
        }else if(!e.shiftKey && (document.activeElement===items.at(-1) || document.activeElement===popup.current)){
          e.preventDefault();items[0].focus();
        }
        e.stopImmediatePropagation();
      }
    };
    document.addEventListener('pointerdown',pointer,true);document.addEventListener('keydown',key,true);
    return ()=>{document.removeEventListener('pointerdown',pointer,true);document.removeEventListener('keydown',key,true);};
  },[open]);
  let display='';
  if(value){
    const d=mode==='time'?parseISO('2000-01-01T'+value):parseISO(value);
    if(!Number.isNaN(+d)) display=format(d,mode==='date'?'EEE, d MMM yyyy':mode==='time'?'h:mm a':'d MMM yyyy · h:mm a');
  }
  const first=startOfWeek(startOfMonth(month),{weekStartsOn:1});
  const shiftTime=(part,delta)=>{
    if(part==='hour') setHour(v=>(v-1+delta+12)%12+1);
    else setMinute(v=>(v+delta+60)%60);
  };
  const stepper=(part,n,delta)=><div className="dt-stepper">
    <button type="button" aria-label={'Increase '+part} onClick={()=>shiftTime(part,delta)}><FiChevronUp/></button>
    <button type="button" className="dt-number" aria-label={'Choose '+part} aria-expanded={timePart===part} onClick={()=>setTimePart(p=>p===part?'':part)}>{pad(n)}</button>
    <button type="button" aria-label={'Decrease '+part} onClick={()=>shiftTime(part,-delta)}><FiChevronDown/></button>
  </div>;
  return <div className="dt-picker">
    <button ref={trigger} type="button" className={'dt-trigger '+(open?'is-open':'')} aria-label={label+(display?': '+display:'')} aria-haspopup="dialog" aria-expanded={open} aria-controls={open?id:undefined} onClick={show}>
      <span className="dt-trigger-icon">{mode==='time'?<FiClock/>:<FiCalendar/>}</span>
      <span className={display?'':'dt-placeholder'}>{display || (mode==='time'?'Choose time':mode==='date'?'Choose date':'Choose date & time')}</span>
      <FiChevronDown className="dt-chevron"/>
    </button>
    {open && createPortal(<div ref={popup} id={id} className="dt-popover" role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} style={{...position,visibility:position.visibility||'hidden'}}>
      <div className="dt-top"><span className="dt-top-icon">{mode==='time'?<FiClock/>:<FiCalendar/>}</span><strong>{mode==='time'?'Choose time':mode==='date'?'Choose date':'Date & time'}</strong>
        <button type="button" className="dt-close" aria-label="Close picker" onClick={close}><FiX/></button></div>
      {hasDate && <div className="dt-calendar">
        <div className="dt-monthbar">
          <button type="button" aria-label="Previous month" onClick={()=>setMonth(m=>subMonths(m,1))}><FiChevronLeft/></button>
          <button type="button" className="dt-month-title" onClick={()=>setView(v=>v==='days'?'months':'days')}>{format(month,'MMMM yyyy')} <FiChevronDown/></button>
          <button type="button" aria-label="Next month" onClick={()=>setMonth(m=>addMonths(m,1))}><FiChevronRight/></button>
        </div>
        {view==='days'?<>
          <div className="dt-week">{weekdays.map((d,i)=><span key={i}>{d}</span>)}</div>
          <div className="dt-days">{Array.from({length:42},(_,i)=>{
            const d=addDays(first,i), active=isSameDay(d,selected);
            return <button type="button" key={i} className={(active?'selected ':'')+(!isSameMonth(d,month)?'outside ':'')+(isSameDay(d,new Date())?'today':'')}
              aria-label={format(d,'EEEE, d MMMM yyyy')} aria-pressed={active} onClick={()=>{setSelected(d);setMonth(startOfMonth(d));}}>{format(d,'d')}</button>;
          })}</div>
        </>:<div className="dt-months">
          <div className="dt-year"><button type="button" aria-label="Previous year" onClick={()=>setMonth(m=>subMonths(m,12))}><FiChevronLeft/></button>{format(month,'yyyy')}
            <button type="button" aria-label="Next year" onClick={()=>setMonth(m=>addMonths(m,12))}><FiChevronRight/></button></div>
          {months.map((name,i)=><button type="button" key={name} onClick={()=>{setMonth(new Date(month.getFullYear(),i,1));setView('days');}}>{name}</button>)}
        </div>}
        <button className="dt-today" type="button" onClick={()=>{const d=new Date();setSelected(d);setMonth(startOfMonth(d));setView('days');}}>Today</button>
      </div>}
      {hasTime && <div className="dt-time"><span className="dt-time-label"><FiClock/> Time</span>
        <div className="dt-time-controls">{stepper('hour',hour,1)}<b>:</b>{stepper('minute',minute,1)}
          <div className="dt-period">{['AM','PM'].map(p=><button type="button" key={p} aria-pressed={period===p} className={period===p?'selected':''} onClick={()=>setPeriod(p)}>{p}</button>)}</div></div>
      </div>}
      {hasTime && timePart && <div className="dt-time-grid" aria-label={'Choose '+timePart}>
        {Array.from({length:timePart==='hour'?12:60},(_,i)=>{
          const n=timePart==='hour'?i+1:i;
          return <button type="button" key={n} className={(timePart==='hour'?hour:minute)===n?'selected':''}
            onClick={()=>{if(timePart==='hour') setHour(n);else setMinute(n);setTimePart('');}}>{pad(n)}</button>;
        })}
      </div>}
      <div className="dt-footer">
        {!required && <button type="button" className="dt-clear" onClick={()=>{onChange('');close();}}>Clear</button>}
        <button type="button" className="dt-apply" onClick={apply}><FiCheck/> Apply</button>
      </div>
    </div>,document.body)}
  </div>;
}
