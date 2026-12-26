import {FiMic,FiSquare} from 'react-icons/fi';
import {useSpeechRecognition} from '../../hooks/useSpeechRecognition';
import {toast} from 'react-toastify';
export default function VoiceButton({onText,disabled}){
  const voice=useSpeechRecognition(onText);
  return <button type="button" className="btn btn-outline-primary voice-btn" disabled={disabled} aria-label={voice.listening?'Stop listening':'Voice input'} onClick={()=>{
    if(!voice.supported) return toast.info('Voice input is unavailable in this browser.');
    voice.toggle();
  }}>{voice.listening?<FiSquare/>:<FiMic/>}</button>;
}
