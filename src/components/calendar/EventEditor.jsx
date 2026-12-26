import StyledSelect from '../common/StyledSelect';
import {useState,useId} from 'react';
import {FiCheckSquare,FiCalendar,FiBell,FiUsers,FiX,FiClock,FiFlag,FiActivity,FiMapPin,FiAlignLeft,FiChevronDown,FiCheck,FiTrash2} from 'react-icons/fi';
import {useMutation,useQueryClient} from '@tanstack/react-query';
import {createEvent,updateEvent,deleteEvent} from '../../api/events.api';
import {localInput,errorMessage} from '../../utils';
import {toast} from 'react-toastify';
import DialogShell from '../common/DialogShell';
import DateTimePicker from '../common/DateTimePicker';

const types=[['task','Task',FiCheckSquare],['meeting','Meeting',FiUsers],['reminder','Reminder',FiBell]];
export default function EventEditor({event,onClose,initialStart,kind}){
  const titleId=useId();
  const [data,setData]=useState({title:event?.title||'',type:event?.type||'task',startTime:localInput(event?.startTime||initialStart||new Date()),
    endTime:localInput(event?.endTime),location:event?.location||'',priority:event?.priority||'medium',notes:event?.notes||'',status:event?.status||'pending'});
  const [validation,setValidation]=useState('');
  const [confirmDelete,setConfirmDelete]=useState(false);
  const cache=useQueryClient();
  const mutation=useMutation({mutationFn:async action=>{
    if(action==='delete') return deleteEvent(event._id);
    const payload={...data,title:data.title.trim(),startTime:new Date(data.startTime).toISOString(),endTime:data.endTime?new Date(data.endTime).toISOString():null};
    return event?updateEvent(event._id,payload):createEvent(payload);
  },onSuccess:(_,action)=>{cache.invalidateQueries();onClose();toast.success(action==='delete'?'Deleted':event?'Changes saved':'Created successfully');},
    onError:e=>toast.error(errorMessage(e))});
  const set=(k,v)=>{setValidation('');setData(d=>({...d,[k]:v}));};
  const noun=kind==='task'?'task':'event';
  const Icon=kind==='task'?FiCheckSquare:FiCalendar;
  const close=()=>{if(mutation.isPending) return;if(confirmDelete) setConfirmDelete(false);else onClose();};
  function submit(e){
    e.preventDefault();
    if(!data.title.trim()){setValidation('Enter a title.');return;}
    if(!data.startTime || (data.endTime && new Date(data.endTime)<=new Date(data.startTime))){
      setValidation('Choose an end time after the start time.');return;
    }
    mutation.mutate('save');
  }
  return <DialogShell onClose={close} labelledBy={titleId}>
    <form className="editor-form" onSubmit={submit}>
      <header className="editor-header"><div className="editor-heading-icon"><Icon/></div><div className="editor-heading-copy">
        <div className="editor-kicker">FOLLOWUP WORKSPACE</div><h2 id={titleId}>{event?'Edit':'New'} {noun}</h2>
        <p>{event?'Update the details below.':'Add the details and save your plan.'}</p></div>
        <button className="editor-close" type="button" aria-label="Close editor" onClick={close}><FiX/></button>
      </header>
      <div className="editor-body">
        <label className="editor-field">Title<input data-autofocus required maxLength={300} placeholder={noun==='task'?'What needs to be done?':'Give this event a name'}
          className="form-control editor-title-input" value={data.title} onChange={e=>set('title',e.target.value)}/></label>
        <div className="editor-field"><span>Type</span><div className="editor-types" role="group" aria-label="Event type">
          {types.map(([value,label,TypeIcon])=><button type="button" key={value} className={data.type===value?'selected':''}
            aria-pressed={data.type===value} onClick={()=>set('type',value)}><TypeIcon/> {label}</button>)}
        </div></div>
        <div className="editor-section-label"><FiClock/> Schedule</div>
        <div className="editor-grid">
          <div className="editor-field">Start<DateTimePicker label="Start" required value={data.startTime} onChange={v=>set('startTime',v)}/></div>
          <div className="editor-field">End <small>Optional</small><DateTimePicker label="End" value={data.endTime} onChange={v=>set('endTime',v)}/></div>
        </div>
        <div className="editor-grid">
          <label className="editor-field"><span><FiFlag/> Priority</span><StyledSelect value={data.priority} onChange={e=>set('priority',e.target.value)}>
            {['low','medium','high'].map(x=><option key={x} value={x}>{x[0].toUpperCase()+x.slice(1)}</option>)}</StyledSelect></label>
          <label className="editor-field"><span><FiActivity/> Status</span><StyledSelect value={data.status} onChange={e=>set('status',e.target.value)}>
            {['pending','done','overdue','cancelled'].map(x=><option key={x} value={x}>{x[0].toUpperCase()+x.slice(1)}</option>)}</StyledSelect></label>
        </div>
        <details className="editor-details" open={event?.location || event?.notes ? true : undefined}>
          <summary><span><FiAlignLeft/> Location & notes</span><FiChevronDown/></summary>
          <div className="editor-details-body">
            <label className="editor-field"><span><FiMapPin/> Location</span><input className="form-control" placeholder="Add a place or meeting link" value={data.location} onChange={e=>set('location',e.target.value)}/></label>
            <label className="editor-field">Notes<textarea className="form-control" rows="3" placeholder="Add any useful details…" value={data.notes} onChange={e=>set('notes',e.target.value)}/></label>
          </div>
        </details>
        {validation && <div className="editor-validation" role="alert">{validation}</div>}
        {confirmDelete && <div className="editor-validation" role="alert">Delete this {noun}? Confirm using the button below.</div>}
      </div>
      <footer className="editor-footer">
        {event && !confirmDelete && <button type="button" className="editor-delete" onClick={()=>setConfirmDelete(true)} disabled={mutation.isPending}><FiTrash2/> Delete</button>}
        <div className="editor-actions"><button type="button" className="editor-cancel" onClick={close} disabled={mutation.isPending}>{confirmDelete?'Keep':'Cancel'}</button>
          {confirmDelete?<button type="button" className="editor-confirm-delete" disabled={mutation.isPending} onClick={()=>mutation.mutate('delete')}>Confirm delete</button>:
            <button className="editor-save" disabled={mutation.isPending}><FiCheck/> {mutation.isPending?'Saving…':event?'Save changes':kind==='task'?'Create task':'Create event'}</button>}
        </div>
      </footer>
    </form>
  </DialogShell>;
}
