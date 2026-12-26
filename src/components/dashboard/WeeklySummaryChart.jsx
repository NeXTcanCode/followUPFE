import {ResponsiveContainer,BarChart,Bar,XAxis,YAxis,Tooltip,CartesianGrid,Cell} from 'recharts';
import {FiBarChart2} from 'react-icons/fi';
export default function WeeklySummaryChart({counts}){
  const data=['meeting','task','reminder'].map(type=>({type:type[0].toUpperCase()+type.slice(1),count:counts?.[type]||0}));
  const colors=['#7564df','#32a99a','#e4a34a'];
  return <section className="panel dashboard-panel">
    <div className="section-heading"><div className="section-icon teal"><FiBarChart2/></div>
      <div><h2>Weekly activity</h2><p>Events by type</p></div><span className="period-pill">Last 7 days</span></div>
    {counts?.total?<div className="activity-chart"><ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{top:12,right:8,left:-24,bottom:0}}>
        <CartesianGrid strokeDasharray="3 4" vertical={false} stroke="var(--line)"/>
        <XAxis dataKey="type" axisLine={false} tickLine={false} tick={{fill:'var(--muted)',fontSize:12}}/>
        <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{fill:'var(--muted)',fontSize:12}}/>
        <Tooltip contentStyle={{borderRadius:12,background:'var(--surface)',border:'1px solid var(--line)',color:'var(--ink)'}}/>
        <Bar dataKey="count" radius={[8,8,0,0]} maxBarSize={48}>{data.map((d,i)=><Cell key={d.type} fill={colors[i]}/>)}</Bar>
      </BarChart></ResponsiveContainer></div>:<div className="dashboard-empty"><div className="empty-icon teal"><FiBarChart2/></div>
      <strong>No activity yet</strong><p>Your weekly activity will appear as you add events.</p></div>}
    <div className="chart-footer"><span className="footer-dot"/>{counts?.done||0} completed <span>·</span> {counts?.total||0} total events</div>
  </section>;
}
