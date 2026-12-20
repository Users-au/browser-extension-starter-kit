import config from './config.js';
import { signIn } from './sign-in.js';

const extension = globalThis.browser ?? globalThis.chrome;
const storage = extension.storage.session;
let pending;

async function begin() {
  try {
    await storage.set({ signIn: { status: 'working' } });
    const profile = await signIn(config, extension.identity);
    await storage.set({ signIn: { status: 'signedIn', label: profile.label } });
  } catch {
    await storage.set({ signIn: { status: 'error' } });
  }
}

extension.runtime.onMessage.addListener((message, sender, reply) => {
  if (sender.id !== extension.runtime.id) return;
  if (message?.action === 'sign-in' && !pending) {
    pending = begin().finally(() => { pending = undefined; });
    reply(true);
  } else if (message?.action === 'sign-out' && !pending) {
    void storage.remove('signIn').then(() => extension.tabs.create({ url: new URL('/logout', config.issuer).href }));
    reply(true);
  }
});
