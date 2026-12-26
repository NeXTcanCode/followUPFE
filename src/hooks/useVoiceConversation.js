import {useEffect,useRef,useState} from 'react';
import {parseMessage,reviewReply,manageReply} from '../api/assistant.api';
import {mergePlanChanges} from '../utils/planChanges';
import {makeSpeech} from '../utils/assistantVoice';

export function useVoiceConversation({onPreview,onSave,onError,onQuery,onManage,onManageAction}){
  const [state,setState]=useState({phase:'idle',message:''});
  const active=useRef(false),generation=useRef(0),speechGeneration=useRef(0),recognition=useRef(null);
  const history=useRef([]),pending=useRef(null),mode=useRef('command');
  const managed=useRef(null);
  const callbacks=useRef({onPreview,onSave,onError});
  callbacks.current={onPreview,onSave,onError,onQuery,onManage,onManageAction};
  const supported=!!(window.SpeechRecognition || window.webkitSpeechRecognition);
  const update=(phase,message)=>setState({phase,message});
  function stop(){
    active.current=false;generation.current++;speechGeneration.current++;
    recognition.current?.abort();recognition.current=null;
    window.speechSynthesis?.cancel();
    history.current=[];pending.current=null;managed.current=null;update('idle','');
  }
  useEffect(()=>()=>{active.current=false;generation.current++;speechGeneration.current++;recognition.current?.abort();window.speechSynthesis?.cancel();},[]);
  function listen(nextMode){
    if(!active.current) return;
    mode.current=nextMode;
    const Speech=window.SpeechRecognition || window.webkitSpeechRecognition;
    if(!Speech){update('waiting','Voice input is unavailable. Type a reply or use a supported browser.');return;}
    const instance=new Speech();recognition.current=instance;
    instance.lang='en-IN';instance.interimResults=false;instance.continuous=false;
    let transcript='',failure='';
    instance.onresult=e=>{transcript=Array.from(e.results).filter(r=>r.isFinal).map(r=>r[0].transcript).join(' ').trim();};
    instance.onerror=e=>{failure=e.error;};
    instance.onend=()=>{
      if(recognition.current!==instance || !active.current) return;
      recognition.current=null;
      if(transcript) handle(transcript,nextMode);
      else update('waiting',failure==='not-allowed'?'Microphone permission was denied. Type a reply or enable microphone access.':'I didn’t catch that. Tap the microphone to try again.');
    };
    try{instance.start();update('listening',nextMode==='confirm'?'Say save, discard, or what you’d like to change.':'Listening…');}
    catch{recognition.current=null;update('waiting','Tap the microphone to continue.');}
  }
  function ask(message,nextMode){
    if(!active.current) return;
    mode.current=nextMode;
    if(!('speechSynthesis' in window) || !window.SpeechSynthesisUtterance){
      update('waiting',message);return;
    }
    update('speaking',message);
    const speech=makeSpeech(message);
    const token=generation.current, speechToken=++speechGeneration.current;
    speech.onend=()=>{if(active.current && token===generation.current && speechToken===speechGeneration.current) listen(nextMode);};
    speech.onerror=()=>{if(active.current && token===generation.current && speechToken===speechGeneration.current) update('waiting',message);};
    window.speechSynthesis.cancel();window.speechSynthesis.speak(speech);
  }
  async function handle(raw,turnMode=mode.current){
    const text=raw.trim();
    if(!active.current || !text) return;
    const token=generation.current;
    if(turnMode==='manage' && managed.current){
      update('thinking','Understanding your response…');
      try{
        const plan=managed.current;
        const reply=await manageReply(text,plan);
        if(token!==generation.current || !active.current) return;
        if(reply.action==='cancel'){
          callbacks.current.onManage?.(null);stop();return;
        }
        if(reply.action==='select' && plan.events[reply.index]){
          const next={...plan,selected:reply.index};managed.current=next;callbacks.current.onManage?.(next);
          ask(managePrompt(next),'manage');return;
        }
        if(reply.action==='revise' && reply.changes){
          const next={...plan,changes:mergePlanChanges(plan.changes,reply.changes)};
          managed.current=next;callbacks.current.onManage?.(next);ask(managePrompt(next),'manage');return;
        }
        if(reply.action==='confirm' && plan.selected!==null && plan.events[plan.selected]){
          await callbacks.current.onManageAction(plan,plan.selected);
          if(token!==generation.current) return;
          stop();
          if(window.speechSynthesis && window.SpeechSynthesisUtterance){
            const speech=makeSpeech(plan.operation==='delete'?'Deleted.':'Changes saved.');
            window.speechSynthesis.speak(speech);
          }
          return;
        }
        ask('Please choose a plan, confirm the proposed action, or cancel.', 'manage');
      }catch{
        if(token===generation.current) update('waiting','Could not complete the request. Please try again.');
      }
      return;
    }
    let decision='unclear';
    if(turnMode==='confirm' && pending.current){
      update('thinking','Understanding your response…');
      try{decision=await reviewReply(text);}
      catch(error){
        if(token===generation.current) update('waiting','Could not understand the response. Try again or use the buttons.');
        return;
      }
      if(token!==generation.current || !active.current) return;
    }
    if(turnMode==='confirm' && decision==='accept' && pending.current){
      if(!pending.current.title?.trim() || !pending.current.startTime){
        ask('What date and time should I use before saving?','command');return;
      }
      update('thinking','Saving your plan…');
      try{
        await callbacks.current.onSave(pending.current);
        if(token!==generation.current) return;
        stop();
        if('speechSynthesis' in window){
          const speech=makeSpeech('Saved.');window.speechSynthesis.speak(speech);
        }
      }catch{
        if(token===generation.current) update('waiting','Could not save. Say confirm to retry or cancel.');
      }
      return;
    }
    if(turnMode==='confirm' && decision==='discard'){
      callbacks.current.onPreview(null);stop();
      if(window.speechSynthesis && window.SpeechSynthesisUtterance){
        const speech=makeSpeech('Discarded.');window.speechSynthesis.speak(speech);
      }
      return;
    }
    if(turnMode==='confirm' && decision==='unclear'){
      ask('Would you like me to save, discard, or change the plan?','confirm');return;
    }
    if(turnMode==='confirm' && decision==='edit' && /^(please )?(edit|change|modify|update)( it| this| that| the plan)?( please)?[.! ]*$/i.test(text)){
      history.current.push({role:'user',content:text},{role:'assistant',content:'What would you like to change?'});
      ask('What would you like to change?','command');return;
    }
    update('thinking','Understanding your request…');
    try{
      const prior=history.current.slice(-10);
      const result=await parseMessage(text,'voice',prior);
      if(token!==generation.current || !active.current) return;
      if(result.intent==='query'){
        pending.current=null;history.current=[];
        callbacks.current.onPreview(null);callbacks.current.onQuery?.(result);
        ask(result.message,'command');return;
      }
      if(result.intent==='manage'){
        callbacks.current.onPreview(null);history.current=[];
        if(!result.events.length){
          callbacks.current.onManage?.(result);
          ask('I couldn’t find a matching plan. Could you give me more details?','command');return;
        }
        startManage(result);return;
      }
      history.current.push({role:'user',content:text});
      if(result.parsedData){
        const preview={...result,requiresConfirmation:true};
        pending.current=result.parsedData;
        callbacks.current.onPreview(preview);
        const d=result.parsedData;
        const time=new Date(d.startTime).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'});
        const prompt='I have a '+d.type+': '+d.title+', '+time+'. Say confirm to save, or tell me what to change.';
        history.current.push({role:'assistant',content:prompt+' '+JSON.stringify(d)});
        ask(prompt,'confirm');
      }else{
        callbacks.current.onPreview(null);
        const question=result.message || 'What date and time should I use?';
        history.current.push({role:'assistant',content:question+(result.draft?' '+JSON.stringify(result.draft):'')});
        ask(question,'command');
      }
    }catch(error){
      if(token!==generation.current) return;
      callbacks.current.onError(error);
      update('waiting','Something went wrong. Tap the microphone to try again.');
    }
  }
  function start(){
    if(!supported){callbacks.current.onError(new Error('Voice input is unavailable in this browser.'));return;}
    generation.current++;active.current=true;history.current=[];pending.current=null;
    callbacks.current.onPreview(null);listen('command');
  }
  function startReview(result,data=result.parsedData){
    if(!supported || !data) return;
    generation.current++;active.current=true;
    pending.current=data;
    history.current=[
      {role:'user',content:data.parsedMeta?.rawText || data.title},
      {role:'assistant',content:'Current plan: '+JSON.stringify(data)}
    ];
    callbacks.current.onPreview({...result,parsedData:data});
    ask('Your plan is '+data.title+'. Say save, discard, or tell me what to change.','confirm');
  }
  function managePrompt(plan){
    if(plan.selected===null) return 'I found '+plan.events.length+' matching plans. '+plan.events.slice(0,5).map((e,i)=>
      'Number '+(i+1)+', '+e.title+', '+new Date(e.startTime).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'})
    ).join('. ')+(plan.events.length>5?'. More are shown in the list':'')+'. Which one do you mean?';
    const event=plan.events[plan.selected];
    const changes=Object.entries(plan.changes||{}).map(([key,value])=>key==='startTime'||key==='endTime'?
      key+' '+(value?new Date(value).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'}):'cleared'):
      (key==='localTime'?'time':key==='localDate'?'date':key)+' '+value).join(', ');
    return plan.operation==='delete'?'Delete '+event.title+' on '+new Date(event.startTime).toLocaleDateString('en-IN')+'? Say confirm or cancel.':
      'Update '+event.title+(changes?' with '+changes:'')+'? Say confirm, or tell me what to change.';
  }
  function startManage(result){
    if(!active.current){generation.current++;history.current=[];}
    const plan={...result,selected:result.selected??(result.events.length===1?0:null)};
    managed.current=plan;callbacks.current.onManage?.(plan);
    if(!plan.events.length) return;
    active.current=true;
    ask(managePrompt(plan),'manage');
  }
  function resume(){
    if(!active.current) return start();
    speechGeneration.current++;recognition.current?.abort();window.speechSynthesis?.cancel();
    // Ignore callbacks from the previous recognizer.
    recognition.current=null;listen(mode.current);
  }
  function manualReply(text){
    speechGeneration.current++;recognition.current?.abort();recognition.current=null;window.speechSynthesis?.cancel();
    handle(text,mode.current);
  }
  return {state,supported,start,startReview,startManage,stop,resume,manualReply};
}
