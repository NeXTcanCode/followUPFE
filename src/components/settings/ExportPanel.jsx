import StyledSelect from '../common/StyledSelect';
import {useState} from 'react';
import {FiDownload,FiFileText,FiCode} from 'react-icons/fi';
import {exportData} from '../../api/export.api';
import {toast} from 'react-toastify';
import {errorMessage} from '../../utils';
import DateTimePicker from '../common/DateTimePicker';
const ranges=[['all','All time'],['7d','Last 7 days'],['15d','Last 15 days'],['30d','Last 30 days'],['custom','Custom range']];
export default function ExportPanel(){
  const [range,setRange]=useState('all');const [from,setFrom]=useState('');const [to,setTo]=useState('');const [busy,setBusy]=useState(false);
  async function download(format){setBusy(true);try{
    const blob=await exportData(format,range==='custom'?'all':range,range==='custom'?{from,to:to+'T23:59:59.999Z'}:{});
    const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='followup.'+format;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }catch(e){toast.error(errorMessage(e));}finally{setBusy(false);}}
  return <section className="panel settings-section"><div className="settings-section-heading"><span className="section-icon teal"><FiDownload/></span>
    <div><h2>Export data</h2><p>Download your events and tasks.</p></div></div>
    <label className="settings-field">Date range<StyledSelect value={range} onChange={e=>setRange(e.target.value)}>
      {ranges.map(([value,label])=><option key={value} value={value}>{label}</option>)}</StyledSelect></label>
    {range==='custom' && <div className="settings-fields mt-3"><div className="settings-picker-field">From<DateTimePicker mode="date" label="From date" value={from} onChange={setFrom}/></div>
      <div className="settings-picker-field">To<DateTimePicker mode="date" label="To date" value={to} onChange={setTo}/></div></div>}
    <div className="export-actions">{[['json',FiCode],['csv',FiFileText]].map(([f,Icon])=><button key={f} className="btn btn-outline-primary"
      disabled={busy || (range==='custom' && (!from || !to || from>to))} onClick={()=>download(f)}><Icon/> Export {f.toUpperCase()}</button>)}</div>
  </section>;
}
