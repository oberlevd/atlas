type InstallPrompt = Event & {
  prompt(): Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

export function enablePwa() {
  const button = document.querySelector<HTMLButtonElement>('[data-install-app]');
  if (!button || !import.meta.env.PROD || !window.isSecureContext || !('serviceWorker' in navigator) ||
      !/^https?:$/.test(location.protocol) || location.hostname === 'tauri.localhost') return;

  let prompt: InstallPrompt | undefined;
  const installed = () => matchMedia('(display-mode: standalone)').matches ||
    Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
  button.hidden = installed();
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    prompt = event as InstallPrompt;
  });
  window.addEventListener('appinstalled', () => { button.hidden = true; });
  void navigator.serviceWorker.register('/service-worker.js').catch(console.warn);

  button.addEventListener('click', async () => {
    if (prompt) {
      const current = prompt;
      prompt = undefined;
      try {
        if ((await current.prompt()).outcome === 'accepted') button.hidden = true;
        return;
      } catch {}
    }
    document.querySelector<HTMLDialogElement>('#install-app-dialog')?.showModal();
  });
}
