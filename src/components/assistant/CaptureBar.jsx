import {useCallback,useState} from 'react';
import {FiZap,FiArrowRight,FiMic,FiSquare,FiMessageCircle,FiSend} from 'react-icons/fi';
import {useMutation,useQuery,useQueryClient} from '@tanstack/react-query';
import {http} from '../../api/axiosInstance';
import {toast} from 'react-toastify';
import {parseMessage} from '../../api/assistant.api';
import {createEvent,updateEvent,deleteEvent} from '../../api/events.api';
import {errorMessage} from '../../utils';
import {useAuthStore} from '../../store/authStore';
import {useVoiceConversation} from '../../hooks/useVoiceConversation';
import ConfirmCard from './ConfirmCard';
import ScheduleAnswer from './ScheduleAnswer';
import ManagePlanCard from './ManagePlanCard';
import {resolvePlanChanges} from '../../utils/planChanges';
import {useCalendarContextStore} from '../../store/calendarContextStore';

export default function CaptureBar({compact=false}){
  const voiceEnabled=useAuthStore(s=>s.user?.preferences?.voiceEnabled !== false);
  const owner=useAuthStore(s=>s.user?.id);
  const timezone=useAuthStore(s=>s.user?.timezone)||'Asia/Kolkata';
  const [text,setText]=useState(''),[result,setResult]=useState(null);
  const [answer,setAnswer]=useState(null);
  const [managed,setManaged]=useState(null);
  const [reply,setReply]=useState(''),[typing,setTyping]=useState(false);
  const cache=useQueryClient();
  const health=useQuery({queryKey:['assistant-health'],queryFn:()=>http.get('/health').then(r=>r.data),staleTime:60000,retry:false});
  const parse=useMutation({mutationFn:({text,source})=>parseMessage(text,source),onSuccess:(r,v)=>{
    if(r.intent==='manage'){setManaged({...r,selected:r.events.length===1?0:null});return;}
    if(r.intent==='query'){showAnswer(r);setResult(null);return;}
    if((r.intent==='schedule' || r.intent==='clarify') && r.draft){
      setResult({parsedData:{...r.draft,startTime:'',parsedMeta:{rawText:v.text,source:v.source,confidence:r.confidence||'rule-based'}},
        confidence:r.confidence||'rule-based',requiresSchedule:true,conflicts:[]});
      toast.info(r.message);return;
    }
    if(!r.parsedData) {toast.info(r.message || 'Please add a date and time.');return;}
    setResult(r);
  },onError:e=>toast.error(errorMessage(e))});
  function showAnswer(r){
    if(r.context) useCalendarContextStore.getState().save(owner,r.context);
    setAnswer(r);
  }
  const save=useMutation({mutationFn:createEvent,onSuccess:()=>{
    setResult(null);setText('');cache.invalidateQueries();toast.success('Plan saved');
  },onError:e=>toast.error(errorMessage(e))});
  const manage=useMutation({mutationFn:async ({plan,index})=>{
    const event=plan.events[index];
    if(!event) throw new Error('Choose a plan first.');
    if(plan.operation==='delete') return deleteEvent(event._id);
    const changes=resolvePlanChanges(plan.changes,event,timezone);
    return updateEvent(event._id,changes);
  },onSuccess:(_,v)=>{
    if(v.plan.operation==='delete') useCalendarContextStore.getState().clear();
    setManaged(null);setText('');cache.invalidateQueries();toast.success(v.plan.operation==='delete'?'Plan deleted':'Plan updated');
  },onError:e=>toast.error(errorMessage(e))});
  const voice=useVoiceConversation({
    onPreview:r=>{setResult(r);if(r){setAnswer(null);setManaged(null);}},onQuery:showAnswer,
    onManage:setManaged,onManageAction:(plan,index)=>manage.mutateAsync({plan,index}),
    onSave:data=>save.mutateAsync(data),onError:e=>toast.error(errorMessage(e))
  });
  const discard=useCallback(()=>setResult(null),[]);
  const voiceActive=voice.state.phase!=='idle';
  function submit(value){
    if(!value.trim()) return;
    voice.stop();setResult(null);setAnswer(null);setManaged(null);parse.mutate({text:value,source:'text'});
  }
  function manualConfirm(data){voice.stop();save.mutate(data);}
  function stop(){voice.stop();setTyping(false);setReply('');}
  return <div className={'capture-area voice-capture'+(compact?' capture-compact':'')}>
    <div className="capture-heading"><span className="capture-icon"><FiZap/></span><div><strong>Quick capture</strong><small>Speak naturally to plan your day</small></div></div>
    {health.data && health.data.assistantVersion!==3 && <p className="capture-conflict" role="alert">The backend is running an older assistant version. Restart the FollowUP backend to enable calendar conversation context.</p>}
    {voiceEnabled && voice.supported && <div className={'voice-control '+(voiceActive?'voice-active':'')}>
      <button className="voice-start" type="button" disabled={parse.isPending || save.isPending || manage.isPending} onClick={voiceActive?stop:()=>{setResult(null);setAnswer(null);setManaged(null);voice.start();}}>
        {voiceActive?<FiSquare/>:<FiMic/>} {voiceActive?'End voice session':'Talk to FollowUP'}
      </button>
      {voiceActive?<span className="voice-status" role="status" aria-live="polite">
        {voice.state.phase==='listening' && <i className="listening-pulse"/>}{voice.state.message}</span>:
        <span className="voice-hint"><FiMessageCircle/> Speak a request, then confirm aloud</span>}
    </div>}
    {voiceEnabled && !voice.supported && <p className="voice-hint">Voice input requires a browser with speech recognition support.</p>}
    {voiceActive && voice.state.phase==='waiting' && <div className="voice-recovery">
      <button className="capture-edit" type="button" onClick={voice.resume}><FiMic/> Continue listening</button>
      <button className="capture-discard" type="button" onClick={()=>setTyping(v=>!v)}>{typing?'Hide text reply':'Type a reply'}</button>
      {typing && <form className="capture-form" onSubmit={e=>{e.preventDefault();if(reply.trim()){voice.manualReply(reply);setReply('');setTyping(false);}}}>
        <input aria-label="Reply to FollowUP" placeholder="Your reply" value={reply} onChange={e=>setReply(e.target.value)}/>
        <button className="capture-save" disabled={!reply.trim()}><FiSend/> Send</button></form>}
    </div>}
    <form className="capture-form capture-text-form" onSubmit={e=>{e.preventDefault();submit(text);}}>
      <input aria-label="Capture an event" placeholder="Or type a request…" value={text} onChange={e=>setText(e.target.value)}/>
      <button className="btn btn-primary" disabled={!text.trim() || parse.isPending}>Capture <FiArrowRight/></button>
    </form>
    {answer && <ScheduleAnswer answer={answer} onClose={()=>setAnswer(null)}/>}
    {managed && <ManagePlanCard plan={managed} busy={manage.isPending}
      onSelect={index=>{stop();setManaged(p=>({...p,selected:index}));}}
      onCancel={()=>{stop();setManaged(null);}}
      onConfirm={()=>{stop();manage.mutate({plan:managed,index:managed.selected});}}
      onVoice={voiceEnabled && voice.supported && !voiceActive?()=>voice.startManage(managed):undefined}/>}
    {result && <ConfirmCard key={result.parsedData.title+result.parsedData.startTime} result={result}
      busy={save.isPending} onConfirm={manualConfirm} onDiscard={()=>{stop();discard();}} onEdit={stop}
      onVoice={voiceEnabled && voice.supported && !voiceActive?data=>voice.startReview(result,data):undefined}/>}
  </div>;
}
