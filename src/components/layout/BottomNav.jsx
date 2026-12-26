import {NavLink} from 'react-router-dom';
import {links} from './Sidebar';
export default function BottomNav(){return <nav className="bottom-nav">{links.map(([path,label,Icon])=><NavLink key={path} to={path} end={path==='/'}><Icon/><span>{label}</span></NavLink>)}</nav>}
