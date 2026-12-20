import { cp, mkdir, writeFile } from 'node:fs/promises';

const issuer = new URL(process.env.USERSAU_ISSUER ?? 'https://identity.example.com');
const clientId = process.env.USERSAU_CLIENT_ID ?? 'your-public-client-id';

if (issuer.protocol !== 'https:' || issuer.username || issuer.password || issuer.pathname !== '/'
  || issuer.search || issuer.hash || issuer.port) {
  throw new Error('Use the HTTPS project origin without a path or port in USERSAU_ISSUER.');
}
if (!clientId.trim()) throw new Error('Set USERSAU_CLIENT_ID to your Browser extension Client ID.');

const manifest = {
  manifest_version: 3,
  name: 'Users.au Sign-in Starter',
  version: '0.1.0',
  description: 'Sign in to a browser extension through your Users.au project.',
  action: { default_popup: 'popup.html' },
  permissions: ['identity', 'storage'],
  host_permissions: [issuer.origin + '/*'],
};
for (const target of ['chromium', 'firefox']) {
  const directory = new URL(`./dist/${target}/`, import.meta.url);
  await mkdir(directory, { recursive: true });
  await cp(new URL('./src/', import.meta.url), directory, { recursive: true });
  const specific = target === 'chromium'
    ? {
        background: { service_worker: 'background.js', type: 'module' },
        ...(process.env.USERSAU_CHROME_KEY && { key: process.env.USERSAU_CHROME_KEY }),
      }
    : {
        background: { scripts: ['background.js'], type: 'module' },
        browser_specific_settings: { gecko: {
          id: process.env.USERSAU_FIREFOX_ADDON_ID ?? 'usersau-starter@example.com',
          data_collection_permissions: { required: ['authenticationInfo'] },
        } },
      };
  await writeFile(new URL('manifest.json', directory), JSON.stringify({ ...manifest, ...specific }, null, 2) + '\n');
  await writeFile(new URL('config.js', directory), `export default ${JSON.stringify({ issuer: issuer.origin, clientId })};\n`);
}
