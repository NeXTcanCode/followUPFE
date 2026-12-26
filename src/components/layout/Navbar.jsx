import {useQueryClient} from '@tanstack/react-query';
import {FiMoon,FiSun,FiLogOut} from 'react-icons/fi';
import {useThemePreference} from '../../hooks/useThemePreference';
import {useAuthStore} from '../../store/authStore';
import {logout} from '../../api/auth.api';
import Notifications from './Notifications';
import Brand from './Brand';
import {Link} from 'react-router-dom';
export default function Navbar(){
  const cache=useQueryClient();const {theme,saving,selectTheme}=useThemePreference();const {user,clear}=useAuthStore();
  async function signOut(){try{await logout();}finally{cache.clear();clear();}}
  const initials=user?.name?.trim().split(/\s+/).slice(0,2).map(part=>part[0]).join('').toUpperCase();
  return <header className="topbar"><Link to="/" className="brand-link" aria-label="FollowUP dashboard"><Brand/></Link>
    <div className="topbar-actions">
      <Notifications/><button className="icon-btn" aria-label="Toggle theme" title="Toggle theme" disabled={saving} onClick={()=>selectTheme(theme==='light'?'dark':'light')}>{theme==='light'?<FiMoon/>:<FiSun/>}</button>
      <span className="topbar-divider"/>
      <div className="user-chip"><span className="user-avatar">{initials}</span><span className="user-name">{user?.name}</span></div>
      <button className="icon-btn" aria-label="Log out" title="Log out" onClick={()=>signOut().catch(()=>{})}><FiLogOut/></button>
    </div></header>;
}
