import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, HashRouter } from 'react-router-dom';
import './index.css';
import App from './App.tsx';
import { ThemeProvider } from './lib/theme';
import { FiltersProvider } from './lib/filters';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <FiltersProvider>
        {/* Hash routing for static hosts that can't rewrite deep links (VITE_HASH_ROUTER=1). */}
        {import.meta.env.VITE_HASH_ROUTER
          ? <HashRouter><App /></HashRouter>
          : <BrowserRouter><App /></BrowserRouter>}
      </FiltersProvider>
    </ThemeProvider>
  </StrictMode>,
);
