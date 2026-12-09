import {useState} from 'react';
import {NavLink} from 'react-router';

/**
 * Displays the dashboard navigation: a collapsible top bar with burger menu on mobile
 * (matching TopNav) and a left sidebar on desktop. Supports either a single {title, links}
 * group or multiple named sections for role dashboards (Admin, Frontdesk, PT), plus an
 * optional footer card pinned to the bottom of the sidebar.
 *
 * @param {Object} props - The component props.
 * @param {string} [props.title] - Single-section navigation title.
 * @param {Array<{to: string, label: string, end?: boolean, disabled?: boolean}>} [props.links] - Single-section navigation links.
 * @param {Array<{title: string, links: Array<{to: string, label: string, end?: boolean, disabled?: boolean}>}>} [props.sections] - Grouped navigation sections.
 * @param {React.ReactNode} [props.footer] - Optional bottom card rendered at the bottom of the sidebar.
 * @returns Sidebar component.
 */
function Sidebar({title, links = [], sections, footer}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const resolvedSections = sections || [{title, links}];

  const closeMenu = () => setIsMenuOpen(false);
  const toggleMenu = () => setIsMenuOpen((prev) => !prev);

  return (
    <aside className="w-full shrink-0 bg-dark px-6 py-4 text-white md:flex md:w-60 md:flex-col md:p-6">
      <div className="flex items-center justify-between gap-4 md:mb-10">
        <p className="text-2xl font-bold text-primary md:text-3xl">MoveIT</p>

        <button
          type="button"
          onClick={toggleMenu}
          aria-expanded={isMenuOpen}
          aria-controls="sidebar-mobile-nav"
          aria-label={isMenuOpen ? 'Sulje valikko' : 'Avaa valikko'}
          className="inline-flex cursor-pointer items-center justify-center rounded-md p-2 text-white transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:hidden"
        >
          {isMenuOpen ? (
            <svg
              aria-hidden="true"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          ) : (
            <svg
              aria-hidden="true"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          )}
        </button>
      </div>

      <div
        id="sidebar-mobile-nav"
        className={`flex-col md:mt-0 md:flex md:flex-1 md:border-t-0 md:pt-0 ${
          isMenuOpen ? 'mt-4 flex border-t border-white/10 pt-4' : 'hidden'
        }`}
      >
        <nav aria-label="Hallintavalikko" className="space-y-6 md:space-y-8">
          {resolvedSections.map((section) => (
            <div key={section.title}>
              {section.title && (
                <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-400 md:mb-4">
                  {section.title}
                </h2>
              )}

              <ul className="space-y-2 md:space-y-3">
                {section.links.map((link) => (
                  <li key={link.to || link.label}>
                    {link.disabled ? (
                      <span className="block cursor-not-allowed px-2 py-1.5 text-sm text-gray-500">
                        {link.label}
                      </span>
                    ) : (
                      <NavLink
                        to={link.to}
                        end={Boolean(link.end)}
                        onClick={closeMenu}
                        className={({isActive}) =>
                          `block rounded-md px-2 py-1.5 text-sm transition-colors hover:text-primary ${
                            isActive
                              ? 'bg-white/10 font-semibold text-primary'
                              : 'text-white/90'
                          }`
                        }
                      >
                        {link.label}
                      </NavLink>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        {footer && <div className="mt-6 md:mt-auto md:pt-8">{footer}</div>}
      </div>
    </aside>
  );
}

export default Sidebar;
