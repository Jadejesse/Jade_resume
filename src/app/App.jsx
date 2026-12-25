import { lazy, Suspense, useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import ClickSound from '../components/effects/ClickSound.jsx';
import { asset } from '../utils/asset.js';

const Home = lazy(() => import('../pages/Home/Home.jsx'));
const Resume = lazy(() => import('../pages/Resume/Resume.jsx'));
const loadLinks = () => import('../pages/Links/Links.jsx');
const Links = lazy(loadLinks);

function RouteFallback() {
  return <div className="route-loading" role="status" aria-live="polite">Loading page…</div>;
}

export default function App() {
  useEffect(() => {
    // Fetch the Links page early so opening it shows no loading screen or blank background.
    if (navigator.connection?.saveData) return;
    const artwork = new window.Image();
    const timer = window.setTimeout(() => {
      loadLinks().catch(() => {});
      artwork.src = asset('assets/images/home-lofi-city.webp');
    }, 800);
    return () => window.clearTimeout(timer);
  }, []);
  return (
    <Suspense fallback={<RouteFallback />}>
      <ClickSound />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/index.html" element={<Home />} />
        <Route path="/resume" element={<Resume />} />
        <Route path="/resume.html" element={<Resume />} />
        <Route path="/links" element={<Links />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
