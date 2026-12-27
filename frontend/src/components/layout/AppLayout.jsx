import { useLocation } from 'react-router-dom'

function AppLayout({
  children,
  sidebar,
  header,
  mobileNav,
  footer,
}) {
  const { pathname } = useLocation()
  const isGenie = pathname.replace(/\/+$/, '').toLowerCase() === '/genie'

  return (
    <div className={`
      min-h-dvh bg-app-background text-app-text
      ${isGenie ? 'h-dvh overflow-hidden' : ''}
    `}>

      {/* Accessibility Skip Link */}

      <a
        href="#main-content"
        className="
          sr-only focus:not-sr-only
          focus:fixed focus:top-3 focus:left-3
          focus:z-[100] focus:bg-brand-700
          focus:text-white focus:px-4
          focus:py-3 focus:rounded-lg
        "
      >
        Skip to main content
      </a>

      {/* Desktop Sidebar */}

      {sidebar && (
        <aside className="
          hidden lg:block fixed
          left-0 top-0 bottom-0
          w-64 bg-white
          border-r border-app-border
          overflow-y-auto z-40
        ">
          {sidebar}
        </aside>
      )}

      {/* Main Application Container */}

      <div className={`
        flex flex-col min-w-0
        ${isGenie ? 'h-dvh min-h-0 overflow-hidden' : 'min-h-dvh'}
        ${sidebar ? 'lg:ml-64' : ''}
        ${
          mobileNav
            ? 'pb-[calc(5rem+env(safe-area-inset-bottom))] lg:pb-0'
            : ''
        }
      `}>

        {/* Application Header */}

        {header && (
          <div className="
            sticky top-0 z-30 bg-white shrink-0
          ">
            {header}
          </div>
        )}

        {/* Main Content */}

        <main
          id="main-content"
          tabIndex={-1}
          className={`
            flex-1 min-w-0 w-full
            ${isGenie
              ? 'min-h-0 flex flex-col overflow-hidden p-2 sm:p-3 lg:p-4'
              : 'p-4 sm:p-6 lg:p-8'}
          `}
        >

          <div className={`
            max-w-7xl mx-auto
            ${isGenie ? 'w-full flex flex-col flex-1 min-h-0 overflow-hidden' : ''}
          `}>
            {children}
          </div>

        </main>

        {/* Application Footer */}

        {footer && !isGenie && (
          <footer className="
            border-t border-app-border
            bg-white
          ">
            {footer}
          </footer>
        )}

      </div>

      {/* Mobile Navigation */}

      {mobileNav && (
        <div className="
          lg:hidden fixed
          bottom-0 left-0 right-0
          z-40 bg-white
        ">
          {mobileNav}
        </div>
      )}

    </div>
  )
}

export default AppLayout