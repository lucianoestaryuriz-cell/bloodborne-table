import { Blob as NodeBlob } from 'node:buffer';
import 'fake-indexeddb/auto';

import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

vi.mock('../src/infrastructure/supabase/client', () => {
  const user = {
    id: 'test-user-id',
    email: 'mestre@teste.com',
  };

  const subscription = {
    unsubscribe: vi.fn(),
  };

  const query = {
    select: vi.fn(() => query),
    eq: vi.fn(() => query),
    maybeSingle: vi.fn(async () => ({
      data: { role: 'master' },
      error: null,
    })),
    then: undefined,
  };

  return {
    supabase: {
      auth: {
        onAuthStateChange: vi.fn((callback) => {
          callback('SIGNED_IN', {
            access_token: 'test-token',
            token_type: 'bearer',
            expires_in: 3600,
            refresh_token: 'test-refresh-token',
            user,
          });

          return {
            data: { subscription },
          };
        }),

        getSession: vi.fn(async () => ({
          data: {
            session: {
              access_token: 'test-token',
              token_type: 'bearer',
              expires_in: 3600,
              refresh_token: 'test-refresh-token',
              user,
            },
          },
          error: null,
        })),

        getUser: vi.fn(async () => ({
          data: { user },
          error: null,
        })),

        signOut: vi.fn(async () => ({
          error: null,
        })),
      },

      from: vi.fn(() => ({
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            eq: vi.fn(() => ({
              maybeSingle: vi.fn(async () => ({
                data: { role: 'master' },
                error: null,
              })),
            })),
            then: (resolve: (value: unknown) => unknown) =>
              Promise.resolve({
                data: [{ role: 'master' }],
                error: null,
              }).then(resolve),
          })),
        })),
      })),
    },
  };
});

Object.defineProperty(globalThis, 'Blob', {
  configurable: true,
  writable: true,
  value: NodeBlob,
});

afterEach(() => {
  cleanup();
  window.location.hash = '';
});