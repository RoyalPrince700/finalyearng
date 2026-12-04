/** Shared HTML snippets for the pre-React app shell (index.html + prerender). */

export const APP_SHELL_STYLES = `
#root{height:100%;width:100%}
.app-shell{height:100%;overflow-y:auto;background:#fff;color:#171717;font-family:'Noto Sans',system-ui,-apple-system,'Segoe UI',sans-serif;-webkit-font-smoothing:antialiased}
html.dark .app-shell{background:#0a0a0a;color:#f5f5f5}
.app-shell-nav{position:sticky;top:0;z-index:50;height:4.5rem;display:flex;align-items:center;justify-content:space-between;gap:.5rem;padding:0 1rem;border-bottom:1px solid rgba(209,209,209,.4);background:rgba(255,255,255,.85);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);box-sizing:border-box}
html.dark .app-shell-nav{border-bottom-color:rgba(38,38,38,.7);background:rgba(10,10,10,.85)}
@media (min-width:1280px){.app-shell-nav{padding:0 2.5rem}}
.app-shell-brand{display:inline-flex;align-items:center;gap:.375rem;color:#0a0a0a;text-decoration:none}
html.dark .app-shell-brand{color:#fff}
.app-shell-wordmark{font-family:Manrope,'Noto Sans',system-ui,sans-serif;font-weight:800;font-size:16px;line-height:1.25;letter-spacing:-.04em}
.app-shell-ng{color:#059669}
html.dark .app-shell-ng{color:#34d399}
.app-shell-cap{fill:#059669}
html.dark .app-shell-cap{fill:#34d399}
.app-shell-hero{position:relative;display:flex;min-height:calc(100svh - 4.5rem);align-items:center;justify-content:center;padding:5rem 1rem;box-sizing:border-box;text-align:center}
@media (min-width:640px){.app-shell-hero{padding-left:1.5rem;padding-right:1.5rem}}
@media (min-width:1024px){.app-shell-hero{padding-left:2rem;padding-right:2rem}}
.app-shell-hero-inner{width:100%;max-width:56rem;margin:0 auto;display:flex;flex-direction:column;align-items:center}
.app-shell-h1{max-width:56rem;margin:0;font-size:2.25rem;font-weight:500;letter-spacing:-.025em;line-height:1.15;color:#0a0a0a}
html.dark .app-shell-h1{color:#fff}
@media (min-width:640px){.app-shell-h1{font-size:3rem}}
@media (min-width:1024px){.app-shell-h1{font-size:3.15rem;line-height:1.12}}
.app-shell-sub{margin:1.25rem 0 0;font-size:1.125rem;font-weight:500;color:#5f5f5f}
html.dark .app-shell-sub{color:#d1d1d1}
@media (min-width:640px){.app-shell-sub{font-size:1.25rem}}
.app-shell-prompt{margin-top:1.5rem;width:100%;max-width:48rem;border:1px solid rgba(168,168,168,.5);border-radius:1.6rem;background:#fafafa;padding:.5rem;box-shadow:0 2px 20px -8px rgba(0,0,0,.15);box-sizing:border-box;text-align:left}
html.dark .app-shell-prompt{border-color:#262626;background:#171717;box-shadow:0 2px 20px -8px rgba(0,0,0,.4)}
@media (min-width:640px){.app-shell-prompt{margin-top:2rem}}
.app-shell-prompt-line{display:block;padding:.75rem 1rem .5rem;font-size:1rem;color:#8a8a8a;min-height:1.5rem}
html.dark .app-shell-prompt-line{color:#a8a8a8}
.app-shell-prompt-bar{display:flex;align-items:center;justify-content:space-between;padding:.25rem .5rem .25rem}
.app-shell-prompt-ghost{height:1.5rem;width:6.5rem;border-radius:999px;background:rgba(0,0,0,.06)}
html.dark .app-shell-prompt-ghost{background:rgba(255,255,255,.08)}
.app-shell-prompt-send{height:2.25rem;width:2.25rem;border-radius:999px;background:#0a0a0a}
html.dark .app-shell-prompt-send{background:#fff}
.app-shell-aura{pointer-events:none;position:absolute;inset:0;z-index:-1;overflow:hidden}
.app-shell-aura::before{content:"";position:absolute;left:50%;top:50%;height:42rem;width:42rem;transform:translate(-50%,-50%);border-radius:999px;background:radial-gradient(closest-side,rgba(5,150,105,.12),transparent)}
html.dark .app-shell-aura::before{background:radial-gradient(closest-side,rgba(52,211,153,.09),transparent)}
.app-shell-route{min-height:calc(100svh - 4.5rem);padding:2.5rem 1rem 4rem;box-sizing:border-box}
@media (min-width:640px){.app-shell-route{padding-left:1.5rem;padding-right:1.5rem}}
.app-shell-route-inner{max-width:56rem;margin:0 auto}
.app-shell-skel{display:block;border-radius:1rem;background:rgba(0,0,0,.06)}
html.dark .app-shell-skel{background:rgba(255,255,255,.08)}
.app-shell-skel-title{height:2rem;width:min(22rem,70%);margin-bottom:1.25rem}
.app-shell-skel-line{height:.875rem;width:100%;max-width:40rem;margin-bottom:.75rem}
.app-shell-skel-line.short{width:65%;max-width:26rem}
.app-shell-skel-card{height:8rem;width:100%;margin-top:2rem;border-radius:1.5rem}
`.trim();

const BRAND_MARK = `<svg width="22" height="22" viewBox="0 0 96 96" aria-hidden="true" focusable="false"><rect x="4" y="79" width="88" height="14" rx="4" fill="currentColor"/><rect x="13" y="60" width="70" height="14" rx="4" fill="currentColor"/><rect x="22" y="41" width="52" height="14" rx="4" fill="currentColor"/><rect x="31" y="22" width="34" height="14" rx="4" fill="currentColor"/><rect x="40" y="3" width="16" height="14" rx="4" class="app-shell-cap" fill="#059669"/></svg>`;

export const APP_SHELL_NAV = `
<header class="app-shell-nav" role="banner">
  <a class="app-shell-brand" href="/" aria-label="FinalYearNG home">
    ${BRAND_MARK}
    <span class="app-shell-wordmark">FinalYear<span class="app-shell-ng">NG</span></span>
  </a>
</header>
`.trim();

export const APP_SHELL_HOME_MAIN = `
<main class="app-shell-hero">
  <div class="app-shell-aura" aria-hidden="true"></div>
  <div class="app-shell-hero-inner">
    <h1 class="app-shell-h1">AI Final Year Project Assistant for Nigerian Students</h1>
    <p class="app-shell-sub">What can I help with?</p>
    <div class="app-shell-prompt" aria-hidden="true">
      <span class="app-shell-prompt-line">Ask anything about your final year project</span>
      <div class="app-shell-prompt-bar">
        <span class="app-shell-prompt-ghost"></span>
        <span class="app-shell-prompt-send"></span>
      </div>
    </div>
  </div>
</main>
`.trim();

export const APP_SHELL_ROUTE_MAIN = `
<main class="app-shell-route" aria-busy="true" aria-label="Loading">
  <div class="app-shell-route-inner">
    <span class="app-shell-skel app-shell-skel-title"></span>
    <span class="app-shell-skel app-shell-skel-line"></span>
    <span class="app-shell-skel app-shell-skel-line short"></span>
    <span class="app-shell-skel app-shell-skel-card"></span>
  </div>
</main>
`.trim();

export const wrapAppShell = (mainHtml) =>
  `<!--app-shell-start--><div class="app-shell" data-app-shell>${APP_SHELL_NAV}${mainHtml}</div><!--app-shell-end-->`;

export const HOME_APP_SHELL = wrapAppShell(APP_SHELL_HOME_MAIN);
export const ROUTE_APP_SHELL = wrapAppShell(APP_SHELL_ROUTE_MAIN);
