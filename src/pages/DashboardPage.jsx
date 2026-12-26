import {useQuery} from '@tanstack/react-query';
import {FiCalendar,FiCheckCircle,FiActivity,FiSun,FiArrowUpRight} from 'react-icons/fi';
import {Link} from 'react-router-dom';
import {format} from 'date-fns';
import {http} from '../api/axiosInstance';
import {useAuthStore} from '../store/authStore';
import DailyDigest from '../components/dashboard/DailyDigest';
import WeeklySummaryChart from '../components/dashboard/WeeklySummaryChart';
import CaptureBar from '../components/assistant/CaptureBar';
import Spinner from '../components/common/Spinner';
import {useState} from 'react';
import EventEditor from '../components/calendar/EventEditor';

function DashboardHero({name}){
  const now=new Date();
  const greeting=now.getHours()<12?'Good morning':now.getHours()<18?'Good afternoon':'Good evening';
  return <section className="dashboard-hero">
    <div className="hero-pattern" aria-hidden="true">
      <svg viewBox="0 0 380 210" fill="none"><g stroke="currentColor" strokeWidth="1">
        <ellipse cx="200" cy="110" rx="175" ry="54" transform="rotate(-24 200 110)"/>
        <ellipse cx="200" cy="110" rx="142" ry="80" transform="rotate(24 200 110)"/>
        <circle cx="200" cy="110" r="69" strokeDasharray="3 5"/>
        <circle cx="200" cy="110" r="95"/>
      </g><circle cx="69" cy="157" r="4" fill="currentColor"/><circle cx="319" cy="48" r="5" fill="currentColor"/></svg>
    </div>
    <div className="hero-copy"><div className="hero-date"><FiSun/> {format(now,'EEEE, d MMMM')}</div>
      <h1>{greeting}, {name?.split(' ')[0]}<span className="hero-period">.</span></h1>
      <p>Your plans, tasks and reminders in one place.</p></div>
    <Link to="/calendar" className="hero-link">Open calendar <FiArrowUpRight/></Link>
  </section>;
}

function Metric({icon:Icon,label,value,detail,tone}){
  return <div className={'metric-card '+tone}><div className="metric-icon"><Icon/></div>
    <div className="metric-content"><span>{label}</span><strong>{value}</strong><small>{detail}</small></div></div>;
}

export default function DashboardPage(){
  const user=useAuthStore(s=>s.user);const [selected,setSelected]=useState(null);
  const today=useQuery({queryKey:['today'],queryFn:()=>http.get('/digest/today').then(r=>r.data)});
  const weekly=useQuery({queryKey:['weekly'],queryFn:()=>http.get('/analytics/weekly').then(r=>r.data)});
  return <div className="dashboard-page">
    <DashboardHero name={user?.name}/>
    <CaptureBar/>
    {today.isLoading||weekly.isLoading?<Spinner/>:<>
      {(today.isError||weekly.isError) && <p className="text-danger" role="alert">Could not load all dashboard data.</p>}
      <div className="metric-grid">
        <Metric icon={FiCalendar} label="Today’s agenda" value={today.isError?'—':today.data?.length??0} detail="Scheduled today" tone="metric-indigo"/>
        <Metric icon={FiCheckCircle} label="Completed" value={weekly.isError?'—':weekly.data?.done??0} detail="In the last 7 days" tone="metric-teal"/>
        <Metric icon={FiActivity} label="Weekly activity" value={weekly.isError?'—':weekly.data?.total??0} detail="Events in the last 7 days" tone="metric-amber"/>
      </div>
      <div className="dashboard-grid">
        <DailyDigest events={today.data||[]} onSelect={setSelected}/>
        <WeeklySummaryChart counts={weekly.data}/>
      </div>
    </>}
    {selected && <EventEditor event={selected} onClose={()=>setSelected(null)}/>}
  </div>;
}
