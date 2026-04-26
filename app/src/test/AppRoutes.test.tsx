import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import App from '../App';
import { DEMO_USERS } from '../context/AppContext';

/**
 * Route-aware fetch mock for tests.
 * Auth endpoint returns the matching user; all data endpoints return empty arrays.
 */
function setupFetchMock() {
  vi.stubGlobal('fetch', vi.fn((url: string, opts?: RequestInit) => {
    const path = new URL(url, 'http://localhost').pathname;
    if (path === '/api/auth/login' && opts?.method === 'POST') {
      const body = JSON.parse(opts.body as string ?? '{}');
      const user = DEMO_USERS.find(u =>
        u.name.split(' ')[0].toLowerCase() === (body.username ?? '').toLowerCase()
      );
      return Promise.resolve({
        ok: !!user,
        status: user ? 200 : 401,
        json: () => Promise.resolve(user ?? { error: 'Invalid credentials' }),
      });
    }
    return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve([]) });
  }));
}

function renderAt(path: string) {
  window.history.pushState({}, 'Test', path);
  return render(<App />);
}

describe('App routing and protected routes', () => {
  beforeEach(() => {
    window.history.pushState({}, 'Test', '/login');
    setupFetchMock();
  });

  afterEach(() => { vi.unstubAllGlobals(); });

  it('redirects unauthenticated users from protected routes to login', () => {
    renderAt('/owner');
    expect(screen.getByText('Green Moon')).toBeInTheDocument();
  });

  it('redirects unknown routes to login', () => {
    renderAt('/not-a-real-route');
    expect(screen.getByText('Green Moon')).toBeInTheDocument();
  });

  it('navigates to the Finance dashboard after login', async () => {
    renderAt('/login');
    // Click Finance role button via text
    fireEvent.click(screen.getByText('Finance'));
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /enter portal/i }));
    });
    expect(screen.getByText('Finance Dashboard')).toBeInTheDocument();
  });
});
