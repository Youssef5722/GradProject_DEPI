import { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';

function LogoMark() {
  return (
    <svg width="36" height="36" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#553629" />
      <path
        d="M11 8h6.5a5 5 0 0 1 0 10H11v6H7V8h4zm0 4v2.5h6.5a1.25 1.25 0 0 0 0-2.5H11z"
        fill="#ffffff"
      />
    </svg>
  );
}

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const isBuilder = useLocation().pathname.startsWith('/builder');

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="legacy">
      {!isBuilder && <header className="site-header">
        <nav className="site-nav container">
          <Link to="/" className="site-brand" onClick={closeMenu}>
            <LogoMark />
            <span>
              Portfolio<span>Genie</span>
            </span>
          </Link>

          <button
            type="button"
            className="menu-toggle"
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
            aria-controls="site-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span />
            <span />
            <span />
          </button>

          <div id="site-navigation" className={`site-links ${menuOpen ? 'is-open' : ''}`}>
            <Link to="/" onClick={closeMenu}>
              Home
            </Link>

            <Link to="/start" onClick={closeMenu}>
              Create Portfolio
            </Link>

            <Link to="/templates" onClick={closeMenu}>
              Templates
            </Link>
          </div>
        </nav>
      </header>}

      {isBuilder ? <Outlet /> : <main><Outlet /></main>}

      {!isBuilder && <footer className="site-footer">
        <div className="container text-center">
          <p className="mb-0">© {new Date().getFullYear()} PortfolioGenie. All rights reserved.</p>
        </div>
      </footer>}
    </div>
  );
}
