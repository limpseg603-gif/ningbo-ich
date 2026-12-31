import React from 'react';
import { createRoot } from 'react-dom/client';
import PageShell from '../components/PageShell.jsx';
import Sprite from '../components/Sprite.jsx';
import Route from '../pages/Route.jsx';
import '../styles/app.css';
import '../styles/pages.css';
import '../styles/pages-dark.css';
import '../styles/sprite.css';
import '../styles/atmosphere.css';
import '../styles/liquid-glass.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <PageShell active="route">
      <Route />
      <Sprite compact />
    </PageShell>
  </React.StrictMode>
);
