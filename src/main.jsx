import '@fontsource-variable/dm-sans';
import '@fontsource-variable/space-grotesk';
import '@fontsource-variable/orbitron';
import '@fontsource/rajdhani/latin-700.css';
import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './app/App.jsx';
import { startLofi } from './hooks/useLofiPlayer.js';
import './styles/tokens.css';
import './styles/globals.css';
import './styles/animations.css';

// Start before either lazy route or the résumé loading sequence.
startLofi();
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* Keep the current page on screen until the next one is ready. */}
    <HashRouter future={{ v7_startTransition: true }}>
      <App />
    </HashRouter>
  </React.StrictMode>,
);
