import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mountInstallNotice } from '../lib/install-app.js';

let mobile = true;
let standalone = false;
let cleanup;

beforeEach(() => {
  mobile = true;
  standalone = false;
  vi.useFakeTimers();
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: vi.fn((query) => ({
      matches: query.includes('display-mode') ? standalone : mobile,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  });
});

afterEach(() => {
  cleanup?.();
  cleanup = null;
  document.querySelectorAll('.install-notice').forEach((notice) => notice.remove());
  vi.useRealTimers();
});

function showNotice() {
  cleanup = mountInstallNotice();
  vi.advanceTimersByTime(3000);
}

describe('phone installation', () => {
  it('offers installation on mobile screens', () => {
    showNotice();
    expect(document.querySelector('aside[aria-label="Instalar aplicación"]')).not.toBeNull();
  });

  it('does not offer installation on desktop screens', () => {
    mobile = false;
    showNotice();
    expect(document.querySelector('.install-notice')).toBeNull();
  });

  it('does not offer installation when already launched as an app', () => {
    standalone = true;
    showNotice();
    expect(document.querySelector('.install-notice')).toBeNull();
  });

  it('invokes the browser installation prompt when available', async () => {
    showNotice();
    const event = new Event('beforeinstallprompt', { cancelable: true });
    const prompt = vi.fn().mockResolvedValue(undefined);
    Object.assign(event, { prompt, userChoice: Promise.resolve({ outcome: 'accepted' }) });
    window.dispatchEvent(event);
    const installButton = document.querySelector('[data-install-action="install"]');
    expect(installButton.textContent).toBe('Instalar');
    installButton.click();
    await Promise.resolve();
    await Promise.resolve();
    expect(prompt).toHaveBeenCalledOnce();
    expect(event.defaultPrevented).toBe(true);
    expect(document.querySelector('.install-notice')).toBeNull();
  });
});
