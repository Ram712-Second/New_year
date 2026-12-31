import React from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/fredoka/500.css';
import '@fontsource/fredoka/600.css';
import '@fontsource/fredoka/700.css';
import '@fontsource/quicksand/400.css';
import '@fontsource/quicksand/500.css';
import '@fontsource/quicksand/600.css';
import './styles/index.css';
import App from './App';
import gsap from 'gsap';

// Dev/test escape hatch: ?nols=1 disables GSAP lag smoothing (useful on slow software renderers)
if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('nols')) {
  gsap.ticker.lagSmoothing(0);
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
