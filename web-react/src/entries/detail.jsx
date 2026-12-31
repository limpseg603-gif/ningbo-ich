import React from 'react';
import { createRoot } from 'react-dom/client';
import Detail from '../pages/Detail.jsx';
import '../styles/detail.css';
import '../styles/sprite.css';
import '../styles/atmosphere.css';
import '../styles/liquid-glass.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Detail />
  </React.StrictMode>
);
