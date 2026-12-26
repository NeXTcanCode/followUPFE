import StyledSelect from '../common/StyledSelect';
import {useState} from 'react';
import {FiSun,FiMoon,FiGlobe,FiClock,FiMic,FiCpu,FiCheck,FiSliders} from 'react-icons/fi';
import {http} from '../../api/axiosInstance';
import {useThemePreference} from '../../hooks/useThemePreference';
import {timezoneOptions,timezoneLabel} from '../../utils/timezones';
import {useAuthStore} from '../../store/authStore';
import {toast} from 'react-toastify';
import {errorMessage} from '../../utils';
import DateTimePicker from '../common/DateTimePicker';
import AssistantVoiceSetting from './AssistantVoiceSetting';

function SettingSwitch({icon:Icon,title,description,checked,onChange}){
  return <label className="setting-switch-row"><span className="setting-row-icon"><Icon/></span>
    <span className="setting-row-copy"><strong>{title}</strong><small>{description}</small></span>
    <input type="checkbox" role="switch" className="setting-switch" checked={checked} onChange={e=>onChange(e.target.checked)}/>
  </label>;
}
export default function PreferencesPanel(){
  const user=useAuthStore(s=>s.user);const setUser=useAuthStore(s=>s.setUser);
  const [data,setData]=useState({timezone:user.timezone,...user.preferences});
  const [saving,setSaving]=useState(false);
  const {theme:activeTheme,saving:themeSaving,selectTheme}=useThemePreference();
  const zones=timezoneOptions(data.timezone);
  const change=(k,v)=>setData(d=>({...d,[k]:v}));
  async function save(e){
    e.preventDefault();setSaving(true);
    try{
      const {theme:unusedTheme,...preferences}=data;
      const r=await http.patch('/account/preferences',preferences);
      const latest=useAuthStore.getState().user;
      setUser({...latest,...r.data});toast.success('Preferences saved');
    }catch(e){toast.error(errorMessage(e));}finally{setSaving(false);}
  }
  return <form onSubmit={save} className="preferences-layout">
    <section className="panel settings-section"><div className="settings-section-heading"><span className="section-icon"><FiSun/></span>
      <div><h2>Appearance</h2><p>Choose the look of your workspace.</p></div></div>
      <div className="theme-options">
        {[['light',FiSun],['dark',FiMoon]].map(([theme,Icon])=><button type="button" key={theme}
          className={'theme-option '+(activeTheme===theme?'chosen':'')} aria-pressed={activeTheme===theme} disabled={themeSaving} onClick={()=>selectTheme(theme)}>
          <span className={'theme-preview preview-'+theme}><i/><b/><b/></span>
          <span className="theme-name"><Icon/> {theme==='light'?'Light':'Dark'} {activeTheme===theme && <FiCheck className="theme-check"/>}</span>
        </button>)}
      </div>
    </section>
    <section className="panel settings-section"><div className="settings-section-heading"><span className="section-icon teal"><FiClock/></span>
      <div><h2>Time & digest</h2><p>Set your local schedule and daily summary time.</p></div></div>
      <div className="settings-fields">
        <label><span><FiGlobe/> Timezone</span><StyledSelect required value={data.timezone} onChange={e=>change('timezone',e.target.value)}>
          <optgroup label="Common timezones">{zones.preferred.map(z=><option key={z} value={z}>{timezoneLabel(z)}</option>)}</optgroup>
          {!!zones.others.length && <optgroup label="All timezones">{zones.others.map(z=><option key={z} value={z}>{timezoneLabel(z)}</option>)}</optgroup>}
        </StyledSelect><small>Used for your daily digest</small></label>
        <div className="settings-picker-field"><span><FiClock/> Digest time</span><DateTimePicker mode="time" label="Digest time" required value={data.digestTime} onChange={v=>change('digestTime',v)}/><small>Daily in your timezone</small></div>
      </div>
    </section>
    <section className="panel settings-section settings-wide"><div className="settings-section-heading"><span className="section-icon"><FiSliders/></span>
      <div><h2>Assistant preferences</h2><p>Control how you capture and interpret plans.</p></div></div>
      <SettingSwitch icon={FiMic} title="Voice capture" description="Allow microphone input and spoken summaries." checked={data.voiceEnabled} onChange={v=>change('voiceEnabled',v)}/>
      <AssistantVoiceSetting/>
      <SettingSwitch icon={FiCpu} title="Use built-in parsing only" description="Skip the connected AI provider for requests." checked={data.neverUseAI} onChange={v=>change('neverUseAI',v)}/>
    </section>
    <div className="settings-save settings-wide"><button className="btn btn-primary" disabled={saving}><FiCheck/> {saving?'Saving…':'Save preferences'}</button></div>
  </form>;
}
