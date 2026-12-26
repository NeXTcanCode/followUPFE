import {useEffect,useState} from 'react';
import {FiVolume2,FiPlay,FiSquare} from 'react-icons/fi';
import {toast} from 'react-toastify';
import StyledSelect from '../common/StyledSelect';
import {availableVoices,getVoicePreference,setVoicePreference,speakText} from '../../utils/assistantVoice';

export default function AssistantVoiceSetting(){
  const [voices,setVoices]=useState([]),[selected,setSelected]=useState(getVoicePreference);
  const [playing,setPlaying]=useState(false);
  const supported=!!(window.speechSynthesis && window.SpeechSynthesisUtterance);
  useEffect(()=>{
    if(!supported) return;
    const synth=window.speechSynthesis;
    const refresh=()=>setVoices(availableVoices());
    refresh();synth.addEventListener('voiceschanged',refresh);
    return ()=>{synth.removeEventListener('voiceschanged',refresh);};
  },[supported]);
  useEffect(()=>()=>{if(playing) window.speechSynthesis?.cancel();},[playing]);
  const english=voices.filter(v=>/^en(?:-|_)/i.test(v.lang));
  const other=voices.filter(v=>!/^en(?:-|_)/i.test(v.lang));
  const current=voices.some(v=>v.voiceURI===selected)?selected:'';
  function change(uri){
    window.speechSynthesis?.cancel();setPlaying(false);
    setSelected(uri);setVoicePreference(uri);toast.success('Assistant voice saved on this device');
  }
  function preview(){
    if(playing){window.speechSynthesis.cancel();setPlaying(false);return;}
    // Keep preview state independent of the voice conversation.
    const synth=window.speechSynthesis;
    if(!synth) return;
    speakText('Hello, I’m FollowUP. I can help you manage your meetings and reminders.',current);
    setPlaying(true);
  }
  useEffect(()=>{
    if(!playing) return;
    const timer=window.setInterval(()=>{
      if(!window.speechSynthesis?.speaking && !window.speechSynthesis?.pending) setPlaying(false);
    },250);
    return ()=>window.clearInterval(timer);
  },[playing]);
  return <div className="assistant-voice-setting">
    <div className="setting-switch-row"><span className="setting-row-icon"><FiVolume2/></span>
      <span className="setting-row-copy"><strong>Assistant voice</strong><small>Choose the voice FollowUP uses for spoken replies on this device.</small></span></div>
    {supported?<div className="assistant-voice-controls">
      <StyledSelect value={current} onChange={e=>change(e.target.value)}>
        <option value="">Automatic · preferred English voice</option>
        {!!english.length && <optgroup label="English voices">{english.map(v=><option key={v.voiceURI} value={v.voiceURI}>{v.name+' · '+v.lang}</option>)}</optgroup>}
        {!!other.length && <optgroup label="Other languages">{other.map(v=><option key={v.voiceURI} value={v.voiceURI}>{v.name+' · '+v.lang}</option>)}</optgroup>}
      </StyledSelect>
      <button type="button" className="capture-edit" onClick={preview}>{playing?<FiSquare/>:<FiPlay/>} {playing?'Stop':'Preview voice'}</button>
      <small>{voices.length?'Voice names depend on your browser and operating system. Preview a voice to hear it.':'Your browser has not loaded any named voices yet. Automatic voice is available if supported.'}</small>
    </div>:<p className="text-muted">Speech synthesis is unavailable in this browser.</p>}
  </div>;
}
