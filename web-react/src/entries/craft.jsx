import React from 'react';
import { createRoot } from 'react-dom/client';
import PageShell from '../components/PageShell.jsx';
import Craft from '../pages/Craft.jsx';
import '../styles/app.css';
import '../styles/pages.css';
import '../styles/pages-dark.css';
import '../styles/atmosphere.css';
import '../styles/liquid-glass.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* 长卷页是沉浸式观看，不放小助手——浮动人物会压住卷右的题记与朱印 */}
    <PageShell active="treasure">
      <Craft />
    </PageShell>
  </React.StrictMode>
);
