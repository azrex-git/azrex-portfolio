import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App';
import './styles/global.css';
import './styles/studio.css';
import './styles/screen-hero.css';

const container = document.getElementById('root')!;
const app = <StrictMode><App /></StrictMode>;
// Production ships complete HTML; the development entry starts empty.
const root = container.querySelector('main')
  ? hydrateRoot(container, app)
  : createRoot(container);
if (!container.querySelector('main')) root.render(app);
if (import.meta.hot) import.meta.hot.dispose(() => root.unmount());
