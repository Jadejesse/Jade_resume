import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, FileText, House } from 'lucide-react';
import { Brand } from '../../components/common/Brand.jsx';
import Music from '../../components/common/Music.jsx';
import Decorations from '../../components/effects/Decorations.jsx';
import { useVisualQuality } from '../../hooks/useVisualQuality.js';
import { links } from '../../data/links.js';
import './Links.css';

function Card({ item }) {
  const body = <>
    <span className="link-code" aria-hidden="true">{item.code}</span>
    <div className="link-copy">
      <p className="link-area">{item.area}</p>
      <h2>{item.name}</h2>
      <p>{item.summary}</p>
      {item.features.length > 0 && <ul>{item.features.map(name => <li key={name}>{name}</li>)}</ul>}
      <p className="link-action">{item.url
        ? <>Open workbench <ArrowUpRight size={17} aria-hidden="true"/>{item.note && <small>{item.note}</small>}</>
        : 'Coming soon'}</p>
    </div>
  </>;
  return item.url
    ? <a className="link-card" href={item.url} target="_blank" rel="noreferrer">{body}</a>
    : <div className="link-card pending">{body}</div>;
}

export default function Links() {
  const quality = useVisualQuality();
  useEffect(() => {
    document.title = 'Jade Chen · Links';
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);
  return <div className="links-page" data-quality={quality}>
    <Decorations home image="assets/images/home-lofi-city.webp" quality={quality}/>
    <header>
      <Brand/>
      <nav aria-label="Main navigation">
        <Link to="/"><House size={18} aria-hidden="true"/>Home</Link>
        <Link to="/resume"><FileText size={18} aria-hidden="true"/>Resume</Link>
      </nav>
    </header>
    <main>
      <h1>Links</h1>
      <p className="links-intro">Workbenches I built for security escalation work.</p>
      {links.map(item => <Card key={item.code} item={item}/>)}
    </main>
    <footer><div className="scene-controls"><Music/></div></footer>
  </div>;
}
