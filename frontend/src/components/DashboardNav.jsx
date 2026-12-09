import Button from './Button';
import {clearStoredAuth} from '../services/apiClient';

/**
 * Displays the top navigation bar for dashboard views.
 *
 * @param {Object} props - Component props.
 * @param {string} props.actionLabel - Main action button label.
 * @param {string} props.actionTo - Main action button route.
 * @param {string} [props.profileTo] - Optional route for the Profile button.
 * @param {React.ReactNode} [props.leftContent] - Optional element rendered on the left side of the top bar.
 * @param {Function} [props.onLogout] - Optional logout callback from parent layout/App.
 * @returns Dashboard navigation component.
 */
function DashboardNav({
  actionLabel,
  actionTo,
  profileTo,
  leftContent,
  onLogout,
}) {
  const handleLogout = () => {
    clearStoredAuth();
    if (onLogout) {
      onLogout();
    }
  };

  return (
    <header className="border-b border-black/5 bg-background px-6 py-4">
      <div
        className={`flex flex-wrap items-center gap-3 ${
          leftContent ? 'justify-between' : 'justify-end'
        }`}
      >
        {leftContent && <div>{leftContent}</div>}

        <nav className="flex flex-wrap items-center justify-end gap-3">
          <Button variant="light" disabled>
            FI / EN
          </Button>
          <Button variant="light" disabled>
            Teema
          </Button>
          {actionLabel && actionTo && (
            <Button to={actionTo} variant="light" className="bg-primary!">
              {actionLabel}
            </Button>
          )}
          {profileTo ? (
            <Button to={profileTo} variant="light">
              Profiili
            </Button>
          ) : (
            <Button variant="light" disabled>
              Profiili
            </Button>
          )}
          <Button to="/" onClick={handleLogout}>
            Kirjaudu ulos
          </Button>
        </nav>
      </div>
    </header>
  );
}

export default DashboardNav;
