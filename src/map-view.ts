export function createMapView(panel, { onChange }) {
  let expanded = false;
  let nativeFullscreen = false;
  let opener;
  let background = [];

  function setExpanded(next) {
    if (expanded === next) return;
    expanded = next;
    document.documentElement.classList.toggle('map-expanded', next);
    if (next) {
      opener = document.activeElement;
      background = [...document.querySelectorAll<HTMLElement>('.sidebar, .topbar, .dashboard > :not(.hero-grid)')]
        .map(element => ({ element, inert: element.inert }));
      background.forEach(({ element }) => { element.inert = true; });
    } else {
      background.forEach(({ element, inert }) => { element.inert = inert; });
      background = [];
    }
    onChange(next);
    if (next) panel.querySelector('[data-action="fullscreen"]')?.focus({ preventScroll: true });
    else opener?.focus?.({ preventScroll: true });
  }

  async function toggle() {
    if (expanded) {
      setExpanded(false);
      if (nativeFullscreen && document.fullscreenElement) {
        try { await document.exitFullscreen(); } catch {}
      }
      nativeFullscreen = false;
      return;
    }
    setExpanded(true);
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
      try {
        await document.documentElement.requestFullscreen();
        nativeFullscreen = true;
        if (!expanded) {
          await document.exitFullscreen();
          nativeFullscreen = false;
        }
      } catch {
        // The viewport-sized map remains available when browser fullscreen is unavailable.
      }
    }
  }

  document.addEventListener('fullscreenchange', () => {
    if (nativeFullscreen && !document.fullscreenElement) {
      nativeFullscreen = false;
      setExpanded(false);
    }
  });
  document.addEventListener('keydown', event => {
    if (!expanded || document.querySelector('dialog[open]')) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      toggle();
    }
    if (event.key === 'Tab') {
      const focusable = [...panel.querySelectorAll('button:not(:disabled), [tabindex="0"]')]
        .filter(element => element.getClientRects().length && getComputedStyle(element).visibility !== 'hidden');
      const first = focusable[0];
      const last = focusable.at(-1);
      if (!first) return;
      if (event.shiftKey && (document.activeElement === first || !panel.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !panel.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    }
  });
  return { toggle };
}
