'use strict';

const installButton = document.getElementById('installOrbe');

window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  installButton.hidden = false;
  installButton.onclick = async () => {
    installButton.hidden = true;
    try {
      await event.prompt();
    } catch (error) {
      console.warn('No se pudo abrir la instalación de Orbe.', error);
    }
  };
});
window.addEventListener('appinstalled', () => { installButton.hidden = true; });

if (window.isSecureContext && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js', {scope: './', updateViaCache: 'none'})
    .catch(error => console.warn('No se pudo activar el modo sin conexión de Orbe.', error));
}
