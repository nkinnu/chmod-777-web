import {useState} from 'react';
import {Link, NavLink} from 'react-router';
import Button from './Button';

/**
 * Displays the top navigation bar with a logo on the left, links + action button on desktop,
 * and a collapsible burger menu on mobile screens.
 *
 * @param {Object} props - The component props.
 * @param {React.ReactNode} [props.logo] - Custom logo element; falls back to brand text.
 * @param {Array<{to: string, label: string}>} [props.links=[]] - Navigation links.
 * @param {string} [props.actionLabel='Liity / Kirjaudu'] - Label for the profile/auth button.
 * @param {string} [props.actionTo='/kirjaudu'] - Target route for the profile/auth button.
 * @returns TopNav component.
 */
function TopNav({
  logo,
  links = [],
  actionLabel = 'Liity / Kirjaudu',
  actionTo = '/kirjaudu',
}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const closeMenu = () => setIsMenuOpen(false);
  const toggleMenu = () => setIsMenuOpen((prev) => !prev);

  const getNavLinkClass = ({isActive}) =>
    `transition-colors hover:text-primary ${
      isActive ? 'font-semibold text-primary' : 'text-white'
    }`;

  return (
    <header className="w-full bg-dark px-6 py-4 text-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
        <Link
          to="/"
          onClick={closeMenu}
          className="shrink-0 text-2xl font-bold text-primary"
        >
          {logo || 'MoveIT'}
        </Link>

        <div className="hidden items-center gap-6 md:flex">
          <nav aria-label="Päänavigaatio">
            <ul className="flex items-center gap-6">
              {links.map((link) => (
                <li key={link.to}>
                  <NavLink
                    to={link.to}
                    end={link.to === '/'}
                    className={getNavLinkClass}
                  >
                    {link.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <Button to={actionTo} variant="light">
            {actionLabel}
          </Button>
        </div>

        <button
          type="button"
          onClick={toggleMenu}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-nav"
          aria-label={isMenuOpen ? 'Sulje valikko' : 'Avaa valikko'}
          className="inline-flex cursor-pointer items-center justify-center rounded-md p-2 text-white transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:hidden"
        >
          {isMenuOpen ? (
            // Generoitu svg koodi burger-nappi ja X -nappi.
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

      {isMenuOpen && (
        <div
          id="mobile-nav"
          className="mx-auto mt-4 max-w-7xl border-t border-white/10 pt-4 md:hidden"
        >
          <nav aria-label="Mobiilinavigaatio">
            <ul className="flex flex-col gap-4">
              {links.map((link) => (
                <li key={link.to}>
                  <NavLink
                    to={link.to}
                    end={link.to === '/'}
                    onClick={closeMenu}
                    className={getNavLinkClass}
                  >
                    {link.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <Button
            to={actionTo}
            variant="light"
            onClick={closeMenu}
            className="mt-4 w-full"
          >
            {actionLabel}
          </Button>
        </div>
      )}
    </header>
  );
}

export default TopNav;
