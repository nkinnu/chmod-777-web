import Button from './Button';

/**
 * Displays the navigation bar for dashboard view
 *
 * @param {Object} props - Component props.
 * @param {string} props.actionLabel - Main action button label.
 * @param {string} props.actionTo - Main action button route.
 * @returns Dashboard navigation component.
 */
function DashboardNav({actionLabel, actionTo, onLogout}) {
  return (
    <header className="bg-background p-4">
      <nav className="flex flex-wrap items-center justify-end gap-3">
        <Button variant="light" disabled>
          FI / EN
        </Button>
        <Button variant="light" disabled>
          Teema
        </Button>
        <Button to={actionTo} variant="light" className="bg-primary!">
          {actionLabel}
        </Button>
        <Button variant="light" disabled>
          Profiili
        </Button>
        <Button to="/" onClick={onLogout}>
          Kirjaudu ulos
        </Button>
      </nav>
    </header>
  );
}

export default DashboardNav;
