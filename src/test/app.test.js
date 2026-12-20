import { afterEach, describe, expect, it } from 'vitest';
import { mountApp } from '../main.js';

let root;
let unmount;

function startApp() {
  root = document.createElement('div');
  document.body.appendChild(root);
  unmount = mountApp(root, { showSplash: false });
  root.querySelector('[data-action="open-login"]').click();
  return root.querySelector('#login-password');
}

function enterPassword(password) {
  const input = root.querySelector('#login-password');
  input.value = password;
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

afterEach(() => {
  unmount?.();
  root?.remove();
  root = null;
  unmount = null;
});

describe('vanilla login', () => {
  it.each(['/index.html', '/banking/', '/banking/index.html'])('opens the HTML entry at %s', (path) => {
    window.history.replaceState({}, '', path);
    try {
      startApp();
      expect(root.querySelector('#login-password')).not.toBeNull();
    } finally {
      window.history.replaceState({}, '', '/');
    }
  });

  it.each(['click', 'enter'])('blocks password 738188 via %s', (method) => {
    const input = startApp();
    enterPassword('738188');
    if (method === 'enter') {
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    } else {
      root.querySelector('[data-action="login"]').click();
    }
    expect(root.querySelector('[role="alert"]')?.textContent).toContain('Su cuenta se encuentra bloqueada');
    expect(root.querySelector('.home-screen')).toBeNull();
  });

  it('opens the dashboard with another nonempty password', () => {
    startApp();
    enterPassword('demo-other');
    root.querySelector('[data-action="login"]').click();
    expect(root.querySelector('.home-screen')).not.toBeNull();
    expect(root.querySelector('.card-owner')?.textContent).toBe('ION ALEJANDRO OPRESCU');
    expect(root.querySelector('.card-number')?.textContent).toBe('4658 8520 3179 7925');
  });

  it('opens account details and keeps available and current balances equal', () => {
    startApp();
    enterPassword('demo-other');
    root.querySelector('[data-action="login"]').click();
    root.querySelector('.account-card').click();
    expect(root.querySelector('.account-screen')).not.toBeNull();
    const balances = [...root.querySelectorAll('.balance-card .balance')].map((element) => element.textContent);
    expect(balances).toHaveLength(2);
    expect(balances[0]).toBe(balances[1]);
    expect(root.querySelector('[data-action="statement"]')).not.toBeNull();
  });
});
