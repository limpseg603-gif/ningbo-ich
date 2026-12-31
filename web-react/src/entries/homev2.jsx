import React from 'react';
import { createRoot } from 'react-dom/client';
import HomeV2 from '../pages/HomeV2.jsx';
import '../styles/home-v2.css';
import '../styles/sprite.css';
import '../styles/atmosphere.css';
import '../styles/liquid-glass.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HomeV2 />
  </React.StrictMode>
);
