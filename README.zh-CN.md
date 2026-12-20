# Users.au 浏览器扩展脚手架

![浏览器扩展内的 Users.au 登录弹窗](https://docs.users.au/images/integrations/browser-extension.svg)

这个示例通过浏览器 Identity API 和 S256 PKCE 登录。扩展弹窗显示用户资料，并可跳转到 Users.au 退出登录。

1. 用 Node.js 24 或更新版本执行 `npm run build`。
2. Chrome 或 Edge 加载 `dist/chromium` 目录。Firefox 从 `about:debugging#/runtime/this-firefox` 临时加载 `dist/firefox/manifest.json`。
3. 在弹窗选择「Copy callback URL」，在 Users.au 创建「浏览器扩展」应用并登记复制的地址。要同时接入两类浏览器，就登记两个地址。
4. 将 `.env.example` 复制为 `.env`，填写 Issuer 和公开的 Client ID。重新构建并重新加载扩展，再点「Sign in」。

Chrome 可通过 `USERSAU_CHROME_KEY` 使用商店的公开 manifest key。本地 Firefox 设置自己的 `USERSAU_FIREFOX_ADDON_ID` 后，重新复制并登记回调地址。

执行 `npm test` 运行测试。[浏览器扩展接入指南](https://docs.users.au/zh/integrations/browser-extension) · [English](README.md)
