import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import ClickSound from '../components/effects/ClickSound.jsx';

const Home = lazy(() => import('../pages/Home/Home.jsx'));
const Resume = lazy(() => import('../pages/Resume/Resume.jsx'));
const Links = lazy(() => import('../pages/Links/Links.jsx'));

function RouteFallback() {
  return <div className="route-loading" role="status" aria-live="polite">Loading page…</div>;
}

export default function App() {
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
