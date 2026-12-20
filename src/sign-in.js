function base64url(bytes) {
  return btoa(String.fromCharCode(...bytes))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '');
}

export const callbackPath = 'oauth/callback';

export async function signIn({ issuer, clientId }, identity) {
  const redirectUri = identity.getRedirectURL(callbackPath);
  const state = crypto.randomUUID();
  const verifier = base64url(crypto.getRandomValues(new Uint8Array(32)));
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
  const authorization = new URL('/oauth/authorize', issuer);
  authorization.search = new URLSearchParams({
    response_type: 'code', client_id: clientId, redirect_uri: redirectUri,
    scope: 'openid profile email', state,
    code_challenge: base64url(new Uint8Array(digest)), code_challenge_method: 'S256',
  });

  const result = await identity.launchWebAuthFlow({ url: authorization.href, interactive: true });
  if (!result) throw new Error('Sign-in closed. Try again when ready.');
  const callback = new URL(result);
  const expected = new URL(redirectUri);
  if (callback.origin !== expected.origin || callback.pathname !== expected.pathname
    || callback.hash || callback.searchParams.get('state') !== state) {
    throw new Error('The sign-in response did not match this request.');
  }
  const code = callback.searchParams.get('code');
  if (!code || callback.searchParams.has('error')) throw new Error('Sign-in was not authorized.');

  const token = await fetch(new URL('/oauth/token', issuer), {
    method: 'POST', redirect: 'error', credentials: 'omit', cache: 'no-store',
    signal: AbortSignal.timeout(15_000),
    headers: { Accept: 'application/json' },
    body: new URLSearchParams({
      grant_type: 'authorization_code', client_id: clientId, redirect_uri: redirectUri, code, code_verifier: verifier,
    }),
  });
  if (!token.ok) throw new Error('The project could not issue an access token.');
  const { access_token: accessToken } = await token.json();
  if (typeof accessToken !== 'string' || !accessToken) throw new Error('The project did not return an access token.');

  const response = await fetch(new URL('/api/user', issuer), {
    redirect: 'error', credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout(15_000),
    headers: { Accept: 'application/json', Authorization: `Bearer ${accessToken}` },
  });
  if (!response.ok) throw new Error('Could not read your Users.au profile.');
  const profile = await response.json();
  return { label: profile.name ?? profile.email ?? profile.sub ?? 'Signed in' };
}
