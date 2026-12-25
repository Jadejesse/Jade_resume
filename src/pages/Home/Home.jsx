import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Download, FileText, FolderOpen, Github, Linkedin, Mail, Terminal, Menu, X,
  MapPin, CloudSun, Sun, Cloud, CloudRain, Snowflake, CloudLightning, Moon
} from 'lucide-react';
import { profile } from '../../data/profile.js';
import { Brand, CompanyMark, cv } from '../../components/common/Brand.jsx';
import { useClock } from '../../hooks/useClock.js';
import { useWeather } from '../../hooks/useWeather.js';
import Decorations from '../../components/effects/Decorations.jsx';
import Nameplate from '../../components/effects/Nameplate.jsx';
import { useVisualQuality } from '../../hooks/useVisualQuality.js';
import Music from '../../components/common/Music.jsx';
import './Home.css';

const sections = [
 ['Home','/'], ['About Me','/resume#about'], ['Expertise','/resume#skills'],
 ['Experience','/resume#experience'], ['Projects','/resume#projects'], ['Links','/links'], ['Contact','/resume#contact']
];
const icons = { '☀️': Sun, '🌤️': CloudSun, '⛅': CloudSun, '☁️': Cloud, '🌫️':Cloud, '🌨️':Snowflake, '⛈️':CloudLightning, '🌧️': CloudRain, '🌦️':CloudRain };
function LocalInfo(){
  const {date,time}=useClock();
  const weather=useWeather();
  const Icon=icons[weather.icon]||Cloud;
  const dark=/^(?:[789]|1[012])[:.].*PM|^(?:[12345]|12)[:.].*AM/.test(time);
  return <div className="local-info">
    <div><MapPin size={16} aria-hidden="true"/>{profile.city}
    {weather.temperature!=null && <><i/>{dark && Icon===Sun?<Moon size={17}/>:<Icon size={19}/>} {weather.temperature}°C</>}</div>
    <div>{date} <b>·</b> {time}</div>
  </div>
}
function Console({onDismiss}){
  const ref=useRef(null);
  const navigate=useNavigate();
  const [error,setError]=useState('');
  const commands = sections.slice(1).map(([,path])=>[path.split('#')[1] || path.slice(1),path]);
  useEffect(()=>{const el=ref.current; el.showModal();el.querySelector("input")?.focus();return ()=>el.close()},[]);
  function submit(e){
    e.preventDefault();
    const field=e.currentTarget.elements.command;
    const value=field.value.trim().toLowerCase();
    const dest = commands.find(([name])=>name.toLowerCase()===({'about me':'about',expertise:'skills'}[value]||value));
    if(dest) navigate(dest[1]);
    else if(value==='exit'||value==='home')onDismiss();
    else setError(value==='help'?'Choose a command above or type exit.':'Unknown command. Try experience or skills.');
    field.value='';
  }
  return <dialog className="shell" aria-label="Portfolio terminal" ref={ref} onCancel={onDismiss} onClick={e=>{if(e.target===ref.current)onDismiss()}}>
    <div><header><Terminal size={19}/>jade@portfolio<button aria-label="Close terminal" onClick={onDismiss}><X size={20}/></button></header>
    <div className="shell-body"><p>Choose a section or type its name.</p><nav>{commands.map(([name,to])=><Link key={to} to={to}>{name.toLowerCase()}</Link>)}</nav>
    <form onSubmit={submit}><span>jade ~$</span><input name="command" autoFocus autoComplete="off" spellCheck={false} aria-label="Enter section name"/></form>
    <div role="status">{error}</div></div></div>
  </dialog>
}
export default function Home(){
  const [menu,setMenu]=useState(false);
  const [shell,setShell]=useState(false);
  useEffect(()=>{
    document.title='Jade Chen · CyberDefense';
    function esc(e){if(e.key==='Escape')setMenu(false)}
    window.addEventListener('keydown',esc);
    return ()=>window.removeEventListener('keydown',esc);
  },[]);
  const quality = useVisualQuality();
  return <div className="desktop" data-quality={quality}>
    <Decorations home quality={quality}/>
    <div className="home-rail" aria-hidden="true" />
    <header className="home-nav">
      <Brand/>
      <nav className={menu?'open':''} id="primary-menu" aria-label="Main navigation">
        {sections.map(([name,url])=><Link key={name} to={url} aria-current={url==='/'?'page':undefined} onClick={()=>setMenu(false)}>{name}</Link>)}
      </nav>
      <button className="menu-toggle" aria-expanded={menu} aria-controls="primary-menu" aria-label={menu?'Close menu':'Open menu'} onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button>
    </header>
    <main className="hero-home" onClick={()=>setMenu(false)}>
      <div className="intro">
        <div className="eyebrow"><CompanyMark/>Microsoft <span/> CyberDefense</div>
        <Nameplate name={profile.name} period/>
        <p>{profile.role.split(' - ')[0]}</p>
      </div>
      <nav className="home-actions" aria-label="Resume options">
        <Link className="primary" to="/resume"><span><FileText size={22}/></span>View Resume</Link>
        <a href={cv} download="Jade-Chen-CV.pdf"><span><Download size={22}/></span>Download CV</a>
      </nav>
    </main>
    <footer className="home-bottom">
      <div className="scene-controls"><Music/></div>
      <nav className="social-dock" aria-label="Links and tools">
        <a href={profile.contact.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><Linkedin className="linkedin" fill="currentColor" strokeWidth={0}/></a>
        <a href={profile.contact.github} target="_blank" rel="noreferrer" aria-label="GitHub"><Github fill="currentColor" strokeWidth={1.6}/></a>
        <a href={'mailto:'+profile.contact.email} aria-label="Email Jade"><Mail/></a>
        <i aria-hidden="true"/>
        <button onClick={()=>setShell(true)} aria-label="Terminal"><Terminal/></button>
        <Link to="/resume#projects" aria-label="Projects"><FolderOpen/></Link>
      </nav>
      <LocalInfo/>
    </footer>
    {shell&&<Console onDismiss={()=>setShell(false)}/>}
  </div>
}
