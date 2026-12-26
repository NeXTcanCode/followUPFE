import {useState} from 'react';
import {FiSettings,FiSliders,FiShield,FiZap} from 'react-icons/fi';
import PreferencesPanel from '../components/settings/PreferencesPanel';
import ExportPanel from '../components/settings/ExportPanel';
import DeleteDataPanel from '../components/settings/DeleteDataPanel';
import CaptureBar from '../components/assistant/CaptureBar';

export default function SettingsPage(){
  const [section,setSection]=useState('preferences');
  return <div className="settings-page">
    <section className="settings-hero">
      <div className="settings-hero-icon"><FiSettings/></div>
      <div><div className="settings-kicker">WORKSPACE CONTROLS</div><h1>Settings</h1>
        <p>Make FollowUP work the way you like.</p></div>
    </section>
    <details className="settings-capture"><summary><FiZap/> Quick capture <span>Open</span></summary><CaptureBar compact/></details>
    <div className="settings-tabs" role="group" aria-label="Settings sections">
      <button className={section==='preferences'?'active':''} aria-pressed={section==='preferences'} onClick={()=>setSection('preferences')}><FiSliders/> Preferences</button>
      <button className={section==='privacy'?'active':''} aria-pressed={section==='privacy'} onClick={()=>setSection('privacy')}><FiShield/> Data & privacy</button>
    </div>
    {section==='preferences'?<PreferencesPanel/>:<div className="settings-privacy"><ExportPanel/><DeleteDataPanel/></div>}
  </div>;
}
