import {NavLink} from 'react-router-dom';
import {FiGrid,FiCalendar,FiCheckSquare,FiSettings,FiZap} from 'react-icons/fi';
export const links=[['/','Dashboard',FiGrid],['/calendar','Calendar',FiCalendar],['/tasks','Tasks',FiCheckSquare],['/settings','Settings',FiSettings]];
export default function Sidebar(){return <aside className="sidebar">
  <div className="sidebar-label">Workspace</div>
  <nav aria-label="Workspace navigation">{links.map(([path,label,Icon])=><NavLink key={path} to={path} end={path==='/'}><Icon/> <span>{label}</span></NavLink>)}</nav>
  <div className="sidebar-tip"><div className="tip-icon"><FiZap/></div><strong>Quick capture</strong><p>Add plans using text or voice from any page.</p></div>
</aside>}
