import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './index.css';
import App from './App.tsx';
import { ThemeProvider } from './lib/theme';
import { FiltersProvider } from './lib/filters';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <FiltersProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </FiltersProvider>
    </ThemeProvider>
  </StrictMode>,
);
