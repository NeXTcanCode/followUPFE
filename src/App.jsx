import {useEffect,lazy,Suspense} from 'react';
import {Routes,Route,Navigate,useLocation} from 'react-router-dom';
import axios from 'axios';
import {motion,useReducedMotion} from 'framer-motion';
import {useAuthStore} from './store/authStore';
import {useUIStore} from './store/uiStore';
import Navbar from './components/layout/Navbar';
import CaptureBar from './components/assistant/CaptureBar';
import Sidebar from './components/layout/Sidebar';
import BottomNav from './components/layout/BottomNav';
import Spinner from './components/common/Spinner';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
const DashboardPage=lazy(()=>import('./pages/DashboardPage'));
const CalendarPage=lazy(()=>import('./pages/CalendarPage'));
const TasksPage=lazy(()=>import('./pages/TasksPage'));
const SettingsPage=lazy(()=>import('./pages/SettingsPage'));
export default function App(){
  const location=useLocation();const reducedMotion=useReducedMotion();
  const {user,ready,setSession,clear}=useAuthStore();const theme=useUIStore(s=>s.theme);
  useEffect(()=>{axios.post('/api/auth/refresh',{}, {withCredentials:true}).then(r=>setSession(r.data)).catch(()=>clear());},[setSession,clear]);
  useEffect(()=>{document.documentElement.dataset.theme=theme;document.documentElement.dataset.bsTheme=theme;},[theme]);
  if(!ready) return <Spinner/>;
  return <Routes>
    <Route path="/login" element={user?<Navigate to="/"/>:<LoginPage/>}/>
    <Route path="/signup" element={user?<Navigate to="/"/>:<SignupPage/>}/>
    <Route path="/*" element={user?<><Navbar/><div className="app-shell"><Sidebar/><main className="main-content">{location.pathname!=='/' && location.pathname!=='/tasks' && location.pathname!=='/settings' && <CaptureBar/>}<Suspense fallback={<Spinner/>}><motion.div key={location.pathname} initial={reducedMotion?false:{opacity:0,y:5}} animate={{opacity:1,y:0}} transition={{duration:0.18}}><Routes>
      <Route path="/" element={<DashboardPage/>}/><Route path="/calendar" element={<CalendarPage/>}/>
      <Route path="/tasks" element={<TasksPage/>}/><Route path="/settings" element={<SettingsPage/>}/><Route path="*" element={<Navigate to="/"/>}/>
    </Routes></motion.div></Suspense></main></div><BottomNav/></>:<Navigate to="/login" replace/>}/>
  </Routes>;
}
