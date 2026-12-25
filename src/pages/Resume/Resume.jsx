import {useEffect,useState} from 'react';
import {Link,useLocation} from 'react-router-dom';
import {ChevronDown, Sun, Moon, UserRound, BriefcaseBusiness, Cpu, Download, Mail, Phone, Linkedin, Github, CodeXml, Gamepad2, MapPin, GraduationCap, Award, ExternalLink, Link2} from 'lucide-react';
import {profile} from '../../data/profile.js';
import {projects} from '../../data/projects.js';
import {useScrollReveal} from '../../hooks/useScrollReveal.js';
import {useTypewriter} from '../../hooks/useTypewriter.js';
import ProfileSkyline from '../../components/resume/ProfileSkyline.jsx';
import Avatar from '../../components/resume/Avatar.jsx';
import {useResumeNavigation} from '../../hooks/useResumeNavigation.js';
import {Brand,cv} from '../../components/common/Brand.jsx';
import Music from '../../components/common/Music.jsx';
import Nameplate from '../../components/effects/Nameplate.jsx';
import { useVisualQuality } from '../../hooks/useVisualQuality.js';
import { sectionColors } from '../../config/effects.config.js';
import Decorations from '../../components/effects/Decorations.jsx';
import KonamiEasterEgg from '../../components/effects/KonamiEasterEgg.jsx';
import LoadingScreen from '../../components/effects/LoadingScreen.jsx';
import Experience from '../../components/resume/Experience.jsx';
import Skills from '../../components/resume/Skills.jsx';
import '@fontsource/rajdhani/latin-500.css';
import '@fontsource/rajdhani/latin-600.css';
import './Effects.css';
import './Resume.css';
import './Neon.css';
import './Typography.css';
import './MobileNavigation.css';
import './Daylight.css';
import './LinksButton.css';

const links=['About','Experience','Skills','Projects','Education','Contact'];
const sectionIcons = {About:UserRound, Experience:BriefcaseBusiness, Skills:Cpu, Projects:CodeXml, Education:GraduationCap, Contact:Mail};
const {contact, certificates}=profile;
function RoleTitle({enabled}) {
  const typed = useTypewriter(profile.role, enabled);
  return <p className="main-title">
    <span className="role-reserve">{profile.role}</span>
    <span className="role-typed" aria-hidden="true">{typed}</span>
  </p>
}
function Section({name,title,children,motion}){
  const id = name.toLowerCase();
  const [ref,show] = useScrollReveal(motion);
  const [night,day] = sectionColors[id];
  return <section ref={ref} className={'sheet card'+(show?' revealed':'')} id={id}
    style={{'--neon-night':night,'--neon-day':day}}>
    <h2>{title || name}</h2>{children}
  </section>;
}
export default function Resume(){
  const {hash}=useLocation();
  const path='/resume';
  const [dark,setDark]=useState(()=>{try{return localStorage.getItem('darkMode')!=='false'}catch{return true}});
  const quality = useVisualQuality();
  const motion = quality !== 'off';
  useEffect(()=>{
    document.title=profile.name+' · Interactive Resume';
    window.scrollTo({top:0,behavior:'instant'});
  },[]);
  const navigation = useResumeNavigation(hash, quality === 'light');
  const current = links.find(label => '#'+label.toLowerCase() === navigation.active) || 'About';
  function toggle(){
    setDark(!dark);
    try{localStorage.setItem('darkMode',String(!dark))}catch{/* Private storage disabled. */}
  }
  return <div className={'resume interactive '+(dark?'night':'day')} data-quality={quality} data-scrolling={navigation.scrolling || undefined}>
    <LoadingScreen/>
    <Decorations quality={quality} activity={navigation.activity} day={!dark}/>
    <KonamiEasterEgg motion={motion}/>
    <Link className="skip-link" to={path+'#about'} onClick={()=>{if(hash==='#about')navigation.jump(hash)}}>Skip to main content</Link>
    <header className={'bar-top' + (navigation.small ? ' compact-nav' : '')}>
      <div className="bar-inner">
        <Brand/>
        <button type="button" className="current-section" onClick={navigation.expand}
          style={{'--current':sectionColors[current.toLowerCase()][dark?0:1]}}
          aria-label={'Show sections, current section ' + current} aria-controls="resume-sections" aria-expanded={!navigation.small}>
          {current}<ChevronDown size={16} aria-hidden="true"/>
        </button>
        <nav id="resume-sections" aria-label="Resume sections">{links.map(label=>{
          const h='#'+label.toLowerCase();
          const Icon=sectionIcons[label];
          return <Link key={h} style={{'--key-color':sectionColors[label.toLowerCase()][dark?0:1]}} aria-current={navigation.active===h?'location':undefined} to={path+h} onClick={()=>{if(hash===h)navigation.jump(h)}}><Icon aria-hidden="true" size={20}/>{label}</Link>
        })}
          <Link style={{'--key-color':dark?'#b9a4ff':'#3f5700'}} to="/links"><Link2 aria-hidden="true" size={20}/>Links</Link>
        </nav>
        <div className="bar-tools">
          <button onClick={toggle} aria-pressed={dark} title={dark?'Use light theme':'Use dark theme'} aria-label={dark?'Use light theme':'Use dark theme'}>{dark?<Sun size={19}/>:<Moon size={19}/>}</button>
        </div>
      </div>
    </header>
    <main className="resume-grid">
      <aside className="identity">
        <ProfileSkyline day={!dark}/>
        <Avatar/>
        <div className="identity-copy">
          <Nameplate name={profile.name}/>
          <RoleTitle enabled={motion}/>
          <div className="address"><MapPin size={16}/>{profile.location}</div>
        </div>
        <div className="id-actions"><a className="save" href={cv} download="Jade-Chen-CV.pdf"><Download size={17}/>Download CV</a>
          <a aria-label="Email Jade" title="Email Jade" href={'mailto:'+contact.email}><Mail size={19}/></a>
        </div>
        <div className="extra"><div className="scene-controls"><Music/></div>
          <details><summary aria-label="Hidden features"><Gamepad2 size={17}/><span className="feature-label">Hidden features</span><span className="feature-short">Extras</span></summary>
            <p>Click the avatar 10 times, or try the Konami code on your keyboard.</p><kbd>↑ ↑ ↓ ↓ ← → ← → B A</kbd>
          </details></div>
      </aside>
      <div ref={navigation.columns} className="sections">
        <Section motion={motion} name="About" title="About Me">{profile.summary.map(t=><p key={t}>{t}</p>)}</Section>
        <Section motion={motion} name="Experience"><Experience motion={motion}/></Section>
        <Section motion={motion} name="Skills"><Skills dark={dark} motion={motion}/></Section>
        <Section motion={motion} name="Projects">{projects.map(proj=>
          <a className="project-row" key={proj.repo} href={contact.github+'/'+proj.repo} target="_blank" rel="noreferrer">
            <CodeXml size={22}/><div><h3>{proj.name}</h3><p>{proj.summary}</p><span>{proj.stack}</span></div><Github size={19}/>
          </a>)}</Section>
        <Section motion={motion} name="Education" title="Education & certifications">
          {profile.education.map(e=><div className="qualification" key={e.school}>
            <GraduationCap size={22} aria-hidden="true"/>
            <div><h3>{e.degree}</h3><p>{e.school} · {e.location}</p></div>
            <span>{e.year}</span>
          </div>)}
          {certificates.map(cert=><a className="qualification" href={cert.url} key={cert.code}
            target="_blank" rel="noreferrer" title="View certification details on Microsoft Learn">
            <Award size={22} aria-hidden="true"/>
            <div><h3>{cert.name}</h3><p>{cert.issuer} · {cert.code}</p></div>
            <ExternalLink size={17} aria-hidden="true"/>
          </a>)}
        </Section>
        <Section motion={motion} name="Contact"><div className="connections">
          <a href={'mailto:'+contact.email}><Mail size={18}/>{contact.email}</a>
          <a href={'tel:'+contact.phone.replace(/\s/g,'')}><Phone size={18}/>{contact.phone}</a>
          <a target="_blank" rel="noreferrer" href={contact.linkedin}><Linkedin size={18}/>LinkedIn</a>
          <a target="_blank" rel="noreferrer" href={contact.github}><Github size={18}/>GitHub</a>
        </div></Section>
        <footer><Link to="/">Back to home</Link><span>© {new Date().getFullYear()} {profile.name}</span></footer>
      </div>
    </main>
  </div>
}
