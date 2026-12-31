import React from 'react';
import { createRoot } from 'react-dom/client';
import PageShell from '../components/PageShell.jsx';
import Sprite from '../components/Sprite.jsx';
import Treasure from '../pages/Treasure.jsx';
import '../styles/app.css';
import '../styles/pages.css';
import '../styles/pages-dark.css';
import '../styles/gallery-3d.css';
import '../styles/sprite.css';
import '../styles/atmosphere.css';
import '../styles/liquid-glass.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <PageShell active="treasure">
      <Treasure />
      <Sprite compact />
    </PageShell>
  </React.StrictMode>
);
