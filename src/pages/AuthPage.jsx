import {useForm} from 'react-hook-form';
import {z} from 'zod';
import {zodResolver} from '@hookform/resolvers/zod';
import {Link,useNavigate} from 'react-router-dom';
import {FiMail,FiLock,FiUser,FiEye,FiEyeOff,FiArrowRight,FiCheck,FiCalendar,FiMic,FiZap} from 'react-icons/fi';
import {login,signup} from '../api/auth.api';
import {useAuthStore} from '../store/authStore';
import {errorMessage} from '../utils';
import {useState} from 'react';

const schema=z.object({name:z.string().optional(),email:z.string().email('Enter a valid email address'),password:z.string().min(8,'Use at least 8 characters').max(72,'Password is too long')});

function Brand(){
  return <div className="auth-brand"><span className="auth-brand-mark" aria-hidden="true"><svg viewBox="0 0 40 40" fill="none">
    <path d="M10 21l7 7 14-16" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M9 13h10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity=".65"/>
  </svg></span><span>FollowUP<span className="auth-brand-dot">.</span></span></div>;
}

function WorkspaceArtwork(){
  return <div className="workspace-art" aria-hidden="true">
    <svg className="orbit-art" viewBox="0 0 500 315" fill="none">
      <defs>
        <linearGradient id="orbit-line" x1="45" y1="20" x2="445" y2="285" gradientUnits="userSpaceOnUse">
          <stop stopColor="#BCB3FF" stopOpacity=".1"/><stop offset=".48" stopColor="#D0C8FF" stopOpacity=".8"/><stop offset="1" stopColor="#A597FF" stopOpacity=".15"/>
        </linearGradient>
        <linearGradient id="core-fill" x1="195" y1="100" x2="305" y2="215" gradientUnits="userSpaceOnUse">
          <stop stopColor="#B6A6FF"/><stop offset=".5" stopColor="#7868F0"/><stop offset="1" stopColor="#4734B7"/>
        </linearGradient>
        <radialGradient id="core-glow"><stop stopColor="#9D86FF" stopOpacity=".5"/><stop offset="1" stopColor="#9D86FF" stopOpacity="0"/></radialGradient>
      </defs>
      <ellipse cx="250" cy="157" rx="150" ry="145" fill="url(#core-glow)"/>
      <g stroke="url(#orbit-line)" strokeWidth="1.3">
        <ellipse cx="250" cy="157" rx="220" ry="69" transform="rotate(-20 250 157)"/>
        <ellipse cx="250" cy="157" rx="185" ry="95" transform="rotate(22 250 157)"/>
        <ellipse cx="250" cy="157" rx="142" ry="118" transform="rotate(-38 250 157)"/>
        <circle cx="250" cy="157" r="83" strokeDasharray="3 6"/>
      </g>
      <circle cx="72" cy="202" r="5" fill="#D8D1FF"/>
      <circle cx="403" cy="91" r="4" fill="#AFA3FF"/>
      <circle cx="352" cy="247" r="3" fill="#E7E2FF"/>
      <rect x="196" y="103" width="108" height="108" rx="32" fill="url(#core-fill)" stroke="#D0C4FF" strokeOpacity=".65" transform="rotate(-12 250 157)"/>
      <path d="M221 157l20 20 39-44" stroke="white" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
    <div className="art-chip art-chip-calendar"><span><FiCalendar/></span><div><b>Calendar</b><small>Planned & ready</small></div></div>
    <div className="art-chip art-chip-capture"><span><FiMic/></span><div><b>Voice capture</b><small>Ready to listen</small></div></div>
  </div>;
}

export default function AuthPage({registering=false}){
  const {register,handleSubmit,setError,formState:{errors,isSubmitting}}=useForm({resolver:zodResolver(schema)});
  const setSession=useAuthStore(s=>s.setSession);
  const navigate=useNavigate();
  const [error,setFailure]=useState('');
  const [visible,setVisible]=useState(false);
  async function submit(data){
    setFailure('');
    if(registering && !data.name?.trim()) return setError('name',{message:'Name is required'});
    try {setSession(await (registering?signup(data):login(data)));navigate('/');}
    catch(e){setFailure(errorMessage(e));}
  }
  return <main className="auth-shell">
    <section className="auth-showcase">
      <Brand/>
      <div className="showcase-content">
        <div className="showcase-kicker"><FiZap/> YOUR PERSONAL WORKSPACE</div>
        <h2>A little more clarity<br/>for every day.</h2>
        <p>Capture thoughts, plan meetings and keep your tasks moving in one calm workspace.</p>
        <WorkspaceArtwork/>
      </div>
      <div className="showcase-footer"><span className="status-light"/> Built for your everyday flow</div>
    </section>
    <section className="auth-form-side">
      <div className="auth-mobile-brand"><Brand/></div>
      <div className="auth-form-wrap">
        <div className="auth-eyebrow"><span/> {registering?'GET STARTED':'YOUR WORKSPACE'}</div>
        <h1>{registering?'Create your account':'Welcome back'}</h1>
        <p className="auth-intro">{registering?'Set up your space and bring your plans together.':'Sign in to pick up where you left off.'}</p>
        <form onSubmit={handleSubmit(submit)} className="auth-form">
          {registering && <div className="auth-field">
            <label htmlFor="auth-name">Full name</label>
            <div className="auth-input"><FiUser aria-hidden="true"/><input id="auth-name" placeholder="Your name" autoComplete="name" {...register('name')}/></div>
            {errors.name && <small className="field-error">{errors.name.message}</small>}
          </div>}
          <div className="auth-field">
            <label htmlFor="auth-email">Email address</label>
            <div className="auth-input"><FiMail aria-hidden="true"/><input id="auth-email" type="email" placeholder="you@example.com" autoComplete="email" aria-invalid={!!errors.email} {...register('email')}/></div>
            {errors.email && <small className="field-error">{errors.email.message}</small>}
          </div>
          <div className="auth-field">
            <label htmlFor="auth-password">Password</label>
            <div className="auth-input"><FiLock aria-hidden="true"/><input id="auth-password" type={visible?'text':'password'} placeholder={registering?'At least 8 characters':'Enter your password'} autoComplete={registering?'new-password':'current-password'} aria-invalid={!!errors.password} {...register('password')}/>
              <button type="button" className="password-toggle" aria-label={visible?'Hide password':'Show password'} onClick={()=>setVisible(v=>!v)}>{visible?<FiEyeOff/>:<FiEye/>}</button></div>
            {errors.password && <small className="field-error">{errors.password.message}</small>}
          </div>
          {error && <div className="auth-error" role="alert">{error}</div>}
          <button className="auth-submit" disabled={isSubmitting}>{isSubmitting?'Please wait…':registering?'Create account':'Log in'} <FiArrowRight/></button>
        </form>
        <div className="auth-switch">{registering?'Already have an account?':'New to FollowUP?'} <Link to={registering?'/login':'/signup'}>{registering?'Log in':'Create an account'} <FiArrowRight/></Link></div>
      </div>
      <div className="auth-bottom"><FiCheck/> Your personal productivity space</div>
    </section>
  </main>;
}
