import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import { App } from './App';
import { AuthProvider } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext';
import { ModalProvider } from './contexts/ModalContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { NotificationProvider } from './contexts/NotificationContext';

import { YatraPlannerProvider } from './contexts/YatraPlannerContext';
import { SpiritualJourneyProvider } from './contexts/SpiritualJourneyContext';
import { HashRouter } from 'react-router-dom';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <ToastProvider>
      <AuthProvider>
        <ModalProvider>
          <ThemeProvider>
            <NotificationProvider>
              <YatraPlannerProvider>
                <SpiritualJourneyProvider>
                  <HashRouter>
                    <App />
                  </HashRouter>
                </SpiritualJourneyProvider>
              </YatraPlannerProvider>
            </NotificationProvider>
          </ThemeProvider>
        </ModalProvider>
      </AuthProvider>
    </ToastProvider>
  </React.StrictMode>
);