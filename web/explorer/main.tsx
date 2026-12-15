import React from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider, ToastProvider } from '../src';
import { ExplorerApp } from './ExplorerApp';

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ThemeProvider defaultMode="auto" storageKey="elvan-ui-explorer-theme">
      <ToastProvider>
        <ExplorerApp />
      </ToastProvider>
    </ThemeProvider>
  </React.StrictMode>,
);
