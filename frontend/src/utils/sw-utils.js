const registerServiceWorker = async () => {
  if (!('serviceWorker' in navigator)) return;

  try {
    const registration = await navigator.serviceWorker.register('/service-worker.js');
    console.log('[sw] Registered:', registration.scope);
  } catch (err) {
    console.error('[sw] Registration failed:', err);
  }
};

const isOnline = () => navigator.onLine;

const onReconnect = (callback) => {
  window.addEventListener('online', callback);
  return () => window.removeEventListener('online', callback);
};

const onDisconnect = (callback) => {
  window.addEventListener('offline', callback);
  return () => window.removeEventListener('offline', callback);
};

export { registerServiceWorker, isOnline, onReconnect, onDisconnect };