import { callbackPath } from './sign-in.js';

const extension = globalThis.browser ?? globalThis.chrome;
const status = document.querySelector('#status');
const signIn = document.querySelector('#sign-in');
const signOut = document.querySelector('#sign-out');
const callback = document.querySelector('#callback');

callback.value = extension.identity.getRedirectURL(callbackPath);
document.querySelector('#copy').addEventListener('click', () => {
  callback.focus();
  callback.select();
  void navigator.clipboard.writeText(callback.value)
    .then(() => { status.textContent = 'Callback URL copied.'; })
    .catch(() => { status.textContent = 'Use your browser’s copy command to copy the selected URL.'; });
});

function render(session) {
  const signedIn = session?.status === 'signedIn';
  signIn.hidden = signedIn;
  signIn.disabled = session?.status === 'working';
  signOut.hidden = !signedIn;
  if (signedIn) status.textContent = session.label;
  else if (session?.status === 'working') status.textContent = 'Finish signing in in the browser window.';
  else if (session?.status === 'error') status.textContent = 'Could not sign in. Check the callback URL and try again.';
  else status.textContent = 'Open your project’s sign-in page.';
}

signIn.addEventListener('click', () => {
  render({ status: 'working' });
  void extension.runtime.sendMessage({ action: 'sign-in' }).catch(() => render({ status: 'error' }));
});
signOut.addEventListener('click', () => {
  void extension.runtime.sendMessage({ action: 'sign-out' });
});
extension.storage.onChanged.addListener((changes, area) => {
  if (area === 'session' && changes.signIn) render(changes.signIn.newValue);
});
const saved = (await extension.storage.session.get('signIn')).signIn;
render(saved);
