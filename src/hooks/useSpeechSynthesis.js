import {speakText} from '../utils/assistantVoice';
export function useSpeechSynthesis(){
  return text=>speakText(text);
}
