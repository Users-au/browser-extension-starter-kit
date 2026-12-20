# Users.au Browser Extension Starter

![The Users.au sign-in popup in a browser extension](https://docs.users.au/images/integrations/browser-extension.svg)

An unpacked extension that signs in through the browser identity API with authorization code and S256 PKCE. The popup shows the signed-in profile and supports signing out through Users.au.

## Run the extension

1. Use Node.js 24 or later. Run `npm run build` to generate `dist/chromium` and `dist/firefox`.
2. In Chrome or Edge, enable developer mode from the extensions page and load `dist/chromium` as an unpacked extension. In Firefox, load the generated manifest as a temporary add-on from `about:debugging#/runtime/this-firefox`.
3. Open the extension and select **Copy callback URL**. Create a **Browser extension** application in your Users.au project and register that URL. Register both callback URLs if you will use both browser builds.
4. Copy `.env.example` to `.env`, set the issuer and public Client ID, then run `npm run build` again. Reload the extension and select **Sign in**.

Set `USERSAU_CHROME_KEY` to the store's public manifest key if you want to keep the same ID for the locally loaded Chrome extension. Set a unique `USERSAU_FIREFOX_ADDON_ID` for your Firefox add-on and copy its callback again after rebuilding.

Run the local suite with `npm test`.

[Browser extension guide](https://docs.users.au/integrations/browser-extension) · [简体中文](README.zh-CN.md)
