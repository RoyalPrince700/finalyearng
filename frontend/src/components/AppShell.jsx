/** Lightweight shell used as Suspense fallback — classes match index.html inline styles. */

const BrandMark = () => (
  <svg width="22" height="22" viewBox="0 0 96 96" aria-hidden="true" focusable="false">
    <rect x="4" y="79" width="88" height="14" rx="4" fill="currentColor" />
    <rect x="13" y="60" width="70" height="14" rx="4" fill="currentColor" />
    <rect x="22" y="41" width="52" height="14" rx="4" fill="currentColor" />
    <rect x="31" y="22" width="34" height="14" rx="4" fill="currentColor" />
    <rect x="40" y="3" width="16" height="14" rx="4" className="app-shell-cap" fill="#059669" />
  </svg>
);

const Nav = () => (
  <header className="app-shell-nav" role="banner">
    <a className="app-shell-brand" href="/" aria-label="FinalYearNG home">
      <BrandMark />
      <span className="app-shell-wordmark">
        FinalYear
        <span className="app-shell-ng">NG</span>
      </span>
    </a>
  </header>
);

const HomeMain = () => (
  <main className="app-shell-hero">
    <div className="app-shell-aura" aria-hidden="true" />
    <div className="app-shell-hero-inner">
      <h1 className="app-shell-h1">AI Final Year Project Assistant for Nigerian Students</h1>
      <p className="app-shell-sub">What can I help with?</p>
      <div className="app-shell-prompt" aria-hidden="true">
        <span className="app-shell-prompt-line">Ask anything about your final year project</span>
        <div className="app-shell-prompt-bar">
          <span className="app-shell-prompt-ghost" />
          <span className="app-shell-prompt-send" />
        </div>
      </div>
    </div>
  </main>
);

const RouteMain = () => (
  <main className="app-shell-route" aria-busy="true" aria-label="Loading">
    <div className="app-shell-route-inner">
      <span className="app-shell-skel app-shell-skel-title" />
      <span className="app-shell-skel app-shell-skel-line" />
      <span className="app-shell-skel app-shell-skel-line short" />
      <span className="app-shell-skel app-shell-skel-card" />
    </div>
  </main>
);

const AppShell = ({ variant = 'home' }) => (
  <div className="app-shell" data-app-shell>
    <Nav />
    {variant === 'home' ? <HomeMain /> : <RouteMain />}
  </div>
);

export default AppShell;
