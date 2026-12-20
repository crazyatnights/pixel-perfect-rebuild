const appIcon = new URL(window.location.protocol === 'file:' ? './public/icons/app-192.png' : './icons/app-192.png', document.baseURI).href;
const INSTALL_DELAY = 3000;

/** Mount the mobile-only home-screen installation notice. */
export function mountInstallNotice() {
  let installPrompt = null;
  let installed = window.matchMedia('(display-mode: standalone)').matches || Boolean(navigator.standalone);
  let dismissed = false;
  let ready = false;
  let instructions = false;
  let notice = null;
  const mobileQuery = window.matchMedia('(max-width: 767px)');
  const standaloneQuery = window.matchMedia('(display-mode: standalone)');
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  const updateInstalled = () => {
    installed = standaloneQuery.matches || Boolean(navigator.standalone);
    render();
  };

  const close = () => {
    notice?.remove();
    notice = null;
  };

  const install = async () => {
    if (!installPrompt) {
      instructions = true;
      render();
      return;
    }
    try {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      installPrompt = null;
      if (choice.outcome === 'accepted') {
        dismissed = true;
        close();
      }
    } catch {
      installPrompt = null;
      instructions = true;
      render();
    }
  };

  function render() {
    if (!mobileQuery.matches || installed || dismissed || !ready) {
      close();
      return;
    }
    if (!notice) {
      notice = document.createElement('aside');
      notice.setAttribute('aria-label', 'Instalar aplicación');
      notice.className = 'install-notice';
      document.body.appendChild(notice);
      notice.addEventListener('click', (event) => {
        const action = event.target.closest('[data-install-action]')?.dataset.installAction;
        if (action === 'close') {
          dismissed = true;
          close();
        }
        if (action === 'install') install();
      });
    }
    notice.innerHTML = `
      <div class="install-summary">
        <img src="${appIcon}" alt="BBVA Demo" width="48" height="48" class="install-icon">
        <div>
          <h2>Instala la app en tu móvil</h2>
          <p>BBVA · Acceso desde tu pantalla de inicio.</p>
        </div>
      </div>
      <button class="install-close icon-button" aria-label="Cerrar aviso de instalación" data-install-action="close">×</button>
      ${instructions ? `
        <p role="status" class="install-instructions">${isIOS
          ? 'En Safari, pulsa Compartir y luego “Añadir a pantalla de inicio”. Activa “Abrir como app” si aparece.'
          : 'Abre esta página en tu navegador y, en su menú, elige “Instalar aplicación” o “Añadir a pantalla de inicio”.'}</p>
      ` : `
        <button class="primary-button install-button" data-install-action="install">${installPrompt ? 'Instalar' : 'Añadir a pantalla de inicio'}</button>
      `}
    `;
  }

  const onPrompt = (event) => {
    event.preventDefault();
    installPrompt = event;
    render();
  };
  const onInstalled = () => {
    installed = true;
    installPrompt = null;
    close();
  };
  const timer = window.setTimeout(() => {
    ready = true;
    render();
  }, INSTALL_DELAY);

  standaloneQuery.addEventListener('change', updateInstalled);
  mobileQuery.addEventListener('change', render);
  window.addEventListener('beforeinstallprompt', onPrompt);
  window.addEventListener('appinstalled', onInstalled);
  render();

  return () => {
    window.clearTimeout(timer);
    close();
    standaloneQuery.removeEventListener('change', updateInstalled);
    mobileQuery.removeEventListener('change', render);
    window.removeEventListener('beforeinstallprompt', onPrompt);
    window.removeEventListener('appinstalled', onInstalled);
  };
}
