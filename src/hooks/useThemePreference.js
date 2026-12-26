import {useUIStore} from '../store/uiStore';
import {useAuthStore} from '../store/authStore';
import {http} from '../api/axiosInstance';
import {toast} from 'react-toastify';

export function useThemePreference(){
  const theme=useUIStore(s=>s.theme);
  const saving=useUIStore(s=>s.themeSaving);
  async function selectTheme(next){
    const ui=useUIStore.getState();
    if(ui.themeSaving || ui.theme===next) return;
    const previous=ui.theme;
    useUIStore.setState({themeSaving:true});
    ui.setTheme(next);
    try{
      const {data}=await http.patch('/account/preferences',{theme:next});
      const auth=useAuthStore.getState();
      if(auth.user) auth.setUser({...auth.user,preferences:data.preferences});
      toast.success((next==='dark'?'Dark':'Light')+' appearance saved');
    }catch{
      ui.setTheme(previous);
      toast.error('Could not save appearance. Your previous theme was restored.');
    }finally{useUIStore.setState({themeSaving:false});}
  }
  return {theme,saving,selectTheme};
}
