import StyledSelect from '../common/StyledSelect';
import {useState} from 'react';
import {motion,useReducedMotion} from 'framer-motion';
import {dateLabel,localInput} from '../../utils';
import DateTimePicker from '../common/DateTimePicker';
import {FiCalendar,FiCheckSquare,FiBell,FiCheck,FiEdit2,FiX,FiZap,FiClock,FiMic} from 'react-icons/fi';

const types=[['task','Task',FiCheckSquare],['meeting','Meeting',FiCalendar],['reminder','Reminder',FiBell]];
export default function ConfirmCard({result,onConfirm,onDiscard,busy,onEdit,onVoice}){
  const [editing,setEditing]=useState(!!result.requiresSchedule);
  const [data,setData]=useState(result.parsedData);
  const reduced=useReducedMotion();
  const Icon=types.find(([type])=>type===data.type)?.[2] || FiCalendar;
  const needsSchedule=!!result.requiresSchedule;
  const change=(key,value)=>setData(d=>({...d,[key]:value}));
  return <motion.section className="capture-confirm" aria-label="Review captured plan"
    initial={reduced?false:{opacity:0,y:8}} animate={{opacity:1,y:0}}>
    <header className="capture-confirm-header">
      <span className="capture-confirm-icon">{needsSchedule?<FiClock/>:<Icon/>}</span>
      <div><h2>{needsSchedule?'Schedule your plan':'Review your plan'}</h2>
        <p>{needsSchedule?'Add a date and time to finish this task.':'Take your time. Confirm when you’re ready.'}</p></div>
      <span className="capture-source"><FiZap/> {result.confidence==='rule-based'?'Keyword match':'AI assisted'}</span>
    </header>
    <form onSubmit={e=>{e.preventDefault();if(data.title?.trim() && data.startTime) onConfirm(data);}}>
      <div className="capture-confirm-body">
        {editing?<div className="capture-fields">
          <label className="capture-field capture-field-wide">Title<input required className="form-control" value={data.title} onChange={e=>change('title',e.target.value)}/></label>
          <label className="capture-field">Type<StyledSelect value={data.type} onChange={e=>change('type',e.target.value)}>
            {types.map(([value,label])=><option key={value} value={value}>{label}</option>)}</StyledSelect></label>
          <div className="capture-field">Date & time<DateTimePicker label="Date and time" required value={localInput(data.startTime)}
            onChange={v=>change('startTime',v?new Date(v).toISOString():'')}/></div>
        </div>:<div className="capture-summary"><strong>{data.title}</strong><span><Icon/> {data.type}</span>
          <span><FiClock/> {dateLabel(data.startTime)}</span></div>}
        {!!result.conflicts?.length && <div className="capture-conflict" role="alert">Possible overlap with {result.conflicts.map(c=>c.title).join(', ')}</div>}
      </div>
      <footer className="capture-confirm-footer">
        <button type="button" className="capture-discard" onClick={onDiscard}><FiX/> Discard</button>
        <div className="capture-confirm-actions">
          {onVoice && <button type="button" className="capture-edit" disabled={busy} onClick={()=>onVoice(data)}><FiMic/> Respond by voice</button>}
          {!needsSchedule && <button type="button" className="capture-edit" onClick={()=>{onEdit?.();setEditing(v=>!v);}}><FiEdit2/> {editing?'Preview':'Edit'}</button>}
          <button type="submit" className="capture-save" disabled={busy || !data.title?.trim() || !data.startTime}><FiCheck/> {busy?'Saving…':'Confirm'}</button>
        </div>
      </footer>
    </form>
  </motion.section>;
}
