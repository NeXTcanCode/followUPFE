const KEY='followup.assistantVoice';

export function getVoicePreference(){
  try{return localStorage.getItem(KEY)||'';}catch{return '';}
}
export function setVoicePreference(uri){
  try{if(uri) localStorage.setItem(KEY,uri);else localStorage.removeItem(KEY);}catch{/* Storage may be unavailable. */}
}
export function availableVoices(){
  return window.speechSynthesis?.getVoices()||[];
}
export function makeSpeech(text,preferred=getVoicePreference()){
  if(!window.SpeechSynthesisUtterance || !window.speechSynthesis) return null;
  const speech=new SpeechSynthesisUtterance(text);
  const voices=availableVoices();
  const namedFemale=v=>/female|samantha|karen|moira|tessa|victoria|zira|neerja|aditi|raveena/i.test(v.name);
  const english=voices.filter(v=>/^en(?:-|_)/i.test(v.lang));
  const voice=voices.find(v=>v.voiceURI===preferred && preferred) ||
    english.find(v=>/^en[-_]IN$/i.test(v.lang) && namedFemale(v)) ||
    english.find(namedFemale) || english.find(v=>/^en[-_]IN$/i.test(v.lang));
  if(voice){speech.voice=voice;speech.lang=voice.lang;}
  else speech.lang='en-IN';
  return speech;
}
export function speakText(text,preferred=getVoicePreference()){
  const speech=makeSpeech(text,preferred);
  if(!speech) return;
  window.speechSynthesis.cancel();window.speechSynthesis.speak(speech);
}
