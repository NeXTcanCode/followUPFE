import {create} from 'zustand';
import {useUIStore} from './uiStore';
import {useCalendarContextStore} from './calendarContextStore';
export const useAuthStore=create(set=>({
  token:null,user:null,ready:false,
  setSession:({accessToken,user})=>{
    if(user?.preferences?.theme) useUIStore.getState().setTheme(user.preferences.theme);
    set({token:accessToken,user,ready:true});
  },
  clear:()=>{useCalendarContextStore.getState().clear();set({token:null,user:null,ready:true});},
  setUser:user=>set({user}),
  setReady:()=>set({ready:true})
}));
