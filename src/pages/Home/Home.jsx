import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { profile } from '../../data/profile.js';
import { useClock } from '../../hooks/useClock.js';
import { useWeather } from '../../hooks/useWeather.js';
import MouseTrail from '../../components/effects/MouseTrail.jsx';
import HomeMusic from '../../components/effects/HomeMusic.jsx';
import ClickSound from '../../components/effects/ClickSound.jsx';
import './Home.css';

const base = import.meta.env.BASE_URL;

const linkedInIcon = (
  <svg viewBox="0 0 24 24" fill="currentColor">
    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
  </svg>
);

const githubIcon = (
  <svg viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
  </svg>
);

const emailIcon = (
  <svg viewBox="0 0 24 24" fill="currentColor">
    <path d="M0 3v18h24v-18h-24zm6.623 7.929l-4.623 5.712v-9.458l4.623 3.746zm-4.141-5.929h19.035l-9.517 7.713-9.518-7.713zm5.694 7.188l3.824 3.099 3.83-3.104 5.612 6.817h-18.779l5.513-6.812zm9.208-1.264l4.616-3.741v9.348l-4.616-5.607z" />
  </svg>
);

const terminalIcon = (
  <svg viewBox="0 0 24 24" fill="currentColor">
    <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zM7.5 17l-1.41-1.41L8.67 13l-2.58-2.59L7.5 9l4 4-4 4zm6.5 0v-2h4v2h-4z" />
  </svg>
);

const portfolioIcon = (
  <svg viewBox="0 0 24 24" fill="currentColor">
    <path d="M20 6h-4V4c0-1.11-.89-2-2-2h-4c-1.11 0-2 .89-2 2v2H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-6 0h-4V4h4v2z" />
  </svg>
);

export default function Home() {
  const { date, time } = useClock();
  const weather = useWeather();

  useEffect(() => {
    document.title = 'Jade Chen - Home';
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return (
    <>
      <div className="background" style={{ backgroundImage: `url(${base}assets/images/1336080.webp)` }} aria-hidden="true" />

      <div className="top-bar">
        <div className="logo">JADE</div>
        <nav className="nav-menu">
          <Link to="/">Home</Link>
          <Link to="/resume#about">About Me</Link>
          <Link to="/resume#skills">Expertise</Link>
          <Link to="/resume#experience">Projects</Link>
          <Link to="/resume#contact">Contact</Link>
        </nav>
        <div className="weather-date">
          <div className="weather" id="weather">
            <span className="weather-icon" aria-hidden="true">{weather.icon}</span>
            <span className="weather-temp" id="temp">
              {weather.temperature != null ? `${weather.temperature}°C` : '--°C'}
            </span>
          </div>
          <div className="date-time">
            <span className="city">{profile.city}</span>
            <span id="date">{date}</span>
            <span id="time">{time}</span>
          </div>
        </div>
      </div>

      <div className="side-icons">
        <Link to="/resume#about" className="icon-card">
          <div className="cloud-icon">☁️</div>
          <div className="icon-label">About Me</div>
        </Link>
        <Link to="/resume#skills" className="icon-card">
          <div className="cloud-icon">☁️</div>
          <div className="icon-label">Expertise</div>
        </Link>
        <Link to="/resume#experience" className="icon-card">
          <div className="cloud-icon">☁️</div>
          <div className="icon-label">Projects</div>
        </Link>
      </div>

      <div className="dock">
        <a href="https://www.linkedin.com/in/jade-c-b1288417b/" target="_blank" rel="noreferrer" className="dock-icon" title="LinkedIn">{linkedInIcon}</a>
        <a href="https://github.com/Jadejesse" target="_blank" rel="noreferrer" className="dock-icon" title="GitHub">{githubIcon}</a>
        <a href="mailto:chosen1edwin@gmail.com" className="dock-icon" title="Email">{emailIcon}</a>
        <Link to="/resume#contact" className="dock-icon" title="Terminal">{terminalIcon}</Link>
        <a href="https://jadejesse.github.io/Jade_resume/" className="dock-icon" title="Portfolio">{portfolioIcon}</a>
      </div>

      <MouseTrail />
      <HomeMusic />
      <ClickSound />
    </>
  );
}
