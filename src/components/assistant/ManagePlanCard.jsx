import {FiCalendar,FiMic,FiCheck,FiTrash2,FiX,FiEdit2} from 'react-icons/fi';
import {useAuthStore} from '../../store/authStore';

export default function ManagePlanCard({plan,onSelect,onConfirm,onCancel,onVoice,busy}){
  const timezone=useAuthStore(s=>s.user?.timezone)||'Asia/Kolkata';
  const date=v=>new Intl.DateTimeFormat('en-IN',{timeZone:timezone,weekday:'short',day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit'}).format(new Date(v));
  const event=plan.selected==null?null:plan.events[plan.selected];
  const changeText=Object.entries(plan.changes||{}).map(([k,v])=>
    [({startTime:'Start',endTime:'End',localTime:'New time',localDate:'New date',title:'Title',type:'Type',location:'Location'})[k]||k,
      v==null?'Clear':k==='startTime'||k==='endTime'?date(v):v]);
  return <section className="schedule-answer manage-plan" aria-label="Review existing plan">
    <header><span className="capture-confirm-icon">{plan.operation==='delete'?<FiTrash2/>:<FiEdit2/>}</span>
      <div><h2>{plan.operation==='delete'?'Delete a plan':'Update a plan'}</h2>
      <p>{!plan.events.length?'No matching plans found':event?'Review before confirming':'Choose the matching plan'}</p></div>
      <button className="schedule-answer-close" type="button" aria-label="Cancel request" onClick={onCancel}><FiX/></button></header>
    {plan.events.length>0 && <ul>{plan.events.map((e,i)=><li key={e._id}>
      <button type="button" className={'manage-option '+(plan.selected===i?'selected':'')} aria-pressed={plan.selected===i} onClick={()=>onSelect(i)}>
        <span className="schedule-type-dot"/><span><strong>{e.title}</strong><small><FiCalendar/> {date(e.startTime)}</small></span>
      </button></li>)}</ul>}
    {plan.truncated && <p className="schedule-empty">More plans match. Give a more specific date or name.</p>}
    {event && plan.operation==='update' && <div className="manage-changes"><strong>Proposed changes</strong>
      {changeText.map(([k,v])=><div key={k}><span>{k}</span><b>{v}</b></div>)}</div>}
    <footer className="manage-actions">
      <button type="button" className="capture-discard" onClick={onCancel}>Cancel</button>
      {onVoice && !!plan.events.length && <button type="button" className="capture-edit" onClick={onVoice}><FiMic/> Respond by voice</button>}
      <button type="button" className={plan.operation==='delete'?'manage-delete':'capture-save'} disabled={!event || busy || (plan.operation==='update' && !changeText.length)} onClick={onConfirm}>
        {plan.operation==='delete'?<FiTrash2/>:<FiCheck/>} {busy?'Working…':plan.operation==='delete'?'Confirm delete':'Confirm update'}</button>
    </footer>
  </section>;
}
