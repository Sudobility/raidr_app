import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ReactNode } from 'react';

const openSignIn = vi.fn();

// The page's own parts are real; only Firebase-backed pieces are replaced.
vi.mock('@/context/AuthContext', () => ({
  useAuth: () => ({
    user: null,
    isLoading: false,
    getToken: async () => null,
    signOut: async () => undefined,
  }),
}));
vi.mock('@/components/auth/SignInProvider', () => ({
  SignInProvider: ({ children }: { children: ReactNode }) => <>{children}</>,
}));
vi.mock('@/components/auth/signInContext', () => ({
  useSignInModal: () => ({ openSignIn }),
}));

import OAuthAuthorizePage from './OAuthAuthorizePage';

describe('OAuthAuthorizePage', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    fetchMock.mockResolvedValue(
      new Response(
        JSON.stringify({
          success: true,
          data: {
            id: 'req-1',
            client_name: 'Claude',
            redirect_host: 'localhost',
            scope: null,
          },
        }),
        { status: 200, headers: { 'content-type': 'application/json' } }
      )
    );
    vi.stubGlobal('fetch', fetchMock);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    fetchMock.mockReset();
  });

  it('renders signed out at /oauth/authorize and asks the API about the request', async () => {
    render(
      <MemoryRouter initialEntries={['/oauth/authorize?request_id=req-1']}>
        <Routes>
          <Route path="/oauth/authorize" element={<OAuthAuthorizePage />} />
        </Routes>
      </MemoryRouter>
    );
    expect(await screen.findByText('Connect an AI assistant')).toBeDefined();
    expect(String(fetchMock.mock.calls[0]?.[0])).toMatch(/\/oauth\/requests\/req-1$/);
  });
});
