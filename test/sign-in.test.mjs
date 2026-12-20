import assert from 'node:assert/strict';
import { test } from 'node:test';
import { signIn } from '../src/sign-in.js';

const issuer = 'https://identity.example.com';
const clientId = 'test-extension';
const redirects = [
  'https://abcdefghijklmnopabcdefghijklmnop.chromiumapp.org/oauth/callback',
  'https://0123456789abcdef0123456789abcdef01234567.extensions.allizom.org/oauth/callback',
];

for (const redirect of redirects) {
  test(`returns public profile data after PKCE with ${new URL(redirect).hostname}`, async (t) => {
    let challenge;
    t.mock.method(globalThis, 'fetch', async (url, options) => {
      if (url.pathname === '/oauth/token') {
        assert.equal(options.body.get('redirect_uri'), redirect);
        assert.equal(options.body.get('client_secret'), null);
        assert.equal(options.body.get('code'), 'fixture-code');
        const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(options.body.get('code_verifier')));
        assert.equal(Buffer.from(digest).toString('base64url'), challenge);
        return Response.json({ access_token: 'fixture-token' });
      }
      assert.equal(url.pathname, '/api/user');
      assert.equal(options.headers.Authorization, 'Bearer fixture-token');
      return Response.json({ name: 'Example User' });
    });
    const profile = await signIn({ issuer, clientId }, {
      getRedirectURL(path) {
        assert.equal(path, 'oauth/callback');
        return redirect;
      },
      async launchWebAuthFlow({ url, interactive }) {
        assert.equal(interactive, true);
        const authorize = new URL(url);
        assert.equal(authorize.origin, issuer);
        assert.equal(authorize.searchParams.get('code_challenge_method'), 'S256');
        challenge = authorize.searchParams.get('code_challenge');
        const response = new URL(redirect);
        response.search = new URLSearchParams({ code: 'fixture-code', state: authorize.searchParams.get('state') });
        return response.href;
      },
    });
    assert.deepEqual(profile, { label: 'Example User' });
  });
}

test('rejects a mismatched state before any token request', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', () => assert.fail('No HTTP request expected'));
  await assert.rejects(signIn({ issuer, clientId }, {
    getRedirectURL: () => redirects[0],
    launchWebAuthFlow: async () => redirects[0] + '?code=fixture-code&state=wrong',
  }), /did not match/);
  assert.equal(fetch.mock.callCount(), 0);
});
