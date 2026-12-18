import { Outlet, useLocation } from 'react-router-dom';
import { SiteHeader } from '../lovable/components/pg/SiteHeader.jsx';

export default function Layout() {
  const { pathname } = useLocation();
  const isBuilder = pathname.startsWith('/builder');
  const isPreview = pathname === '/preview';
  const usesLegacyBootstrap =
    pathname.startsWith('/upload-cv') || pathname.startsWith('/review-cv');

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {!isBuilder && <SiteHeader />}

      <div className={usesLegacyBootstrap ? 'legacy flex-1 flex flex-col' : 'flex-1 flex flex-col'}>
        <Outlet />
      </div>

      {!isBuilder && !isPreview && (
        <footer className="border-t border-border bg-card/70 py-6 text-center text-xs text-muted-foreground">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            © {new Date().getFullYear()} PortfolioGenie. All rights reserved.
          </div>
        </footer>
      )}
    </div>
  );
}
