self.addEventListener('install', (event) => {
    self.skipWaiting();
  });
  
  self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
      self.skipWaiting();
    }
  });
  
  self.addEventListener('waiting', (event) => {
    const updateWaitingEvent = new CustomEvent('serviceWorkerUpdateWaiting', {
      detail: event.target,
    });
    window.dispatchEvent(updateWaitingEvent);
  });