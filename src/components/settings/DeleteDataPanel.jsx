import StyledSelect from '../common/StyledSelect';
import {useState} from 'react';
import {FiTrash2,FiAlertTriangle,FiShield} from 'react-icons/fi';
import {deleteRange} from '../../api/export.api';
import {http} from '../../api/axiosInstance';
import {useQueryClient} from '@tanstack/react-query';
import {useAuthStore} from '../../store/authStore';
import ConfirmModal from '../common/ConfirmModal';
import {toast} from 'react-toastify';
import {errorMessage} from '../../utils';
import DateTimePicker from '../common/DateTimePicker';
const ranges=[['7d','Last 7 days'],['15d','Last 15 days'],['30d','Last 30 days'],['all','All time'],['custom','Custom range']];
export default function DeleteDataPanel(){
  const [range,setRange]=useState('7d');const [from,setFrom]=useState('');const [to,setTo]=useState('');
  const [count,setCount]=useState(null);const [account,setAccount]=useState(false);const [password,setPassword]=useState('');const [busy,setBusy]=useState(false);
  const cache=useQueryClient();const clear=useAuthStore(s=>s.clear);
  const dates=range==='custom'?{from,to}:{};
  async function preview(){setBusy(true);try{setCount((await deleteRange(range,true,dates)).count);}catch(e){toast.error(errorMessage(e));}finally{setBusy(false);}}
  async function remove(){setBusy(true);try{await deleteRange(range,false,dates);setCount(null);cache.invalidateQueries();toast.success('Events deleted');}catch(e){toast.error(errorMessage(e));}finally{setBusy(false);}}
  async function removeAccount(){if(!password) return;setBusy(true);try{await http.delete('/account',{data:{password}});cache.clear();clear();}catch(e){toast.error(errorMessage(e));}finally{setBusy(false);}}
  return <>
    <section className="panel settings-section"><div className="settings-section-heading"><span className="section-icon"><FiShield/></span>
      <div><h2>Event data</h2><p>Review and remove events in a date range.</p></div></div>
      <label className="settings-field">Delete events from<StyledSelect value={range} onChange={e=>setRange(e.target.value)}>
        {ranges.map(([value,label])=><option key={value} value={value}>{label}</option>)}</StyledSelect></label>
      {range==='custom' && <div className="settings-fields mt-3"><div className="settings-picker-field">From<DateTimePicker mode="date" label="From date" value={from} onChange={setFrom}/></div>
        <div className="settings-picker-field">To<DateTimePicker mode="date" label="To date" value={to} onChange={setTo}/></div></div>}
      <div className="export-actions"><button className="btn btn-outline-danger" disabled={busy || (range==='custom' && (!from || !to || from>to))} onClick={preview}><FiTrash2/> Review deletion</button></div>
    </section>
    <section className="panel settings-section account-danger settings-wide"><div className="settings-section-heading">
      <span className="danger-icon"><FiAlertTriangle/></span><div><h2>Delete account</h2><p>Permanently remove your account and all associated data.</p></div></div>
      <button className="btn btn-outline-danger" onClick={()=>{setPassword('');setAccount(true);}}><FiTrash2/> Delete account</button>
    </section>
    {count!==null && <ConfirmModal title="Delete events?" danger confirmLabel="Delete" onClose={()=>setCount(null)} onConfirm={remove}>This will delete {count} events. Deleted events are permanently removed after 48 hours.</ConfirmModal>}
    {account && <ConfirmModal title="Delete account permanently?" danger confirmLabel="Delete account" onClose={()=>setAccount(false)} onConfirm={removeAccount}>
      <label className="form-label">Confirm your password<input type="password" className="form-control" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)}/></label></ConfirmModal>}
  </>;
}
