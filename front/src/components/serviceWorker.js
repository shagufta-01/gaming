import { Workbox } from 'workbox-window';

export function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    const wb = new Workbox('/sw.js');

    wb.addEventListener('waiting', (event) => {
      console.log('Service Worker waiting', event);
      window.dispatchEvent(new CustomEvent('serviceWorkerUpdateWaiting', { detail: wb }));
    });

    wb.register().then((registration) => {
      console.log('Service Worker registered', registration);
    }).catch((error) => {
      console.error('Service Worker registration failed', error);
    });
  }
}