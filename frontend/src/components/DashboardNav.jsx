import Button from './Button';
import {clearStoredAuth} from '../services/apiClient';

/**
 * Displays the top navigation bar for dashboard views.
 *
 * @param {Object} props - Component props.
 * @param {string} props.actionLabel - Main action button label.
 * @param {string} props.actionTo - Main action button route.
 * @returns Dashboard navigation component.
 */
function DashboardNav({actionLabel, actionTo}) {
  return (
    <header className="border-b border-black/5 bg-background px-6 py-4">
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
        <Button variant="light" disabled>
          Profiili
        </Button>
        <Button to="/" onClick={clearStoredAuth}>
          Kirjaudu ulos
        </Button>
      </nav>
    </header>
  );
}

export default DashboardNav;
