import {useRef,useState,useEffect} from 'react';
export function useSpeechRecognition(onText) {
  const recognition=useRef(null);
  const [listening,setListening]=useState(false);
  const supported=!!(window.SpeechRecognition || window.webkitSpeechRecognition);
  useEffect(()=>()=>recognition.current?.abort(),[]);
  function toggle() {
    if(listening) {recognition.current?.stop();return;}
    const Speech=window.SpeechRecognition || window.webkitSpeechRecognition;
    if(!Speech) return;
    const instance=new Speech(); recognition.current=instance;
    instance.lang='en-IN'; instance.interimResults=false;
    instance.onresult=e=>onText(e.results[0][0].transcript);
    instance.onend=()=>setListening(false);
    instance.onerror=()=>setListening(false);
    try {instance.start();setListening(true);} catch {setListening(false);}
  }
  return {supported,listening,toggle};
}
