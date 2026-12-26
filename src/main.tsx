import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles.css';

// Retire any older service worker and its cached app shell. The previous
// cache-first worker could serve stale HTML for missing JavaScript bundles.
if ('serviceWorker' in navigator) {
  void navigator.serviceWorker.getRegistrations().then(registrations =>
    Promise.all(registrations.map(registration => registration.unregister())),
  );
}
if ('caches' in window) {
  void caches.keys().then(keys =>
    Promise.all(keys.filter(key => key.startsWith('formforge-')).map(key => caches.delete(key))),
  );
}

const root = document.getElementById('root');
if (root) {
  ReactDOM.createRoot(root).render(<React.StrictMode><App /></React.StrictMode>);
}
