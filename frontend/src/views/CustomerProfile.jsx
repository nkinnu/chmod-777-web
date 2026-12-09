import AccountSettings from '../components/AccountSettings';
import Button from '../components/Button';

/**
 * Customer profile and account settings view (/asiakas/profiili).
 * Displays a compact membership summary strip above the shared DB-backed AccountSettings form.
 *
 * @param {Object} props - Component props.
 * @param {Object} props.user - Authenticated customer object.
 * @param {Object | null} props.currentMembership - Active membership plan or null.
 * @param {Function} props.onUserUpdated - Callback to update App user state after saving.
 * @returns CustomerProfile view.
 */
function CustomerProfile({user, currentMembership, onUserUpdated}) {
  const joinedDate = user?.created_at
    ? new Date(user.created_at).toLocaleDateString('fi-FI')
    : null;

  return (
    <div className="space-y-6">
      <AccountSettings
        title="Omat tiedot ja profiili"
        subtitle="Päivitä yhteystietosi, vaihda salasana ja hallinnoi ilmoitusasetuksiasi."
        initialUser={{
          id: user?.id,
          name: user?.name || '',
          email: user?.email || '',
          phone: user?.phone || '',
          role: user?.role || 'customer',
          language: 'fi',
          notifications: {
            emailAlerts: true,
            scheduleChanges: true,
          },
        }}
        onUserUpdated={onUserUpdated}
      />

      <section className="rounded-xl border border-black/5 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-dark">Jäsenyystiedot</h2>
            <p className="text-sm text-gray-600">
              Nykyinen taso:{' '}
              <span className="font-semibold text-dark">
                {currentMembership ? currentMembership.name : 'Kokeilujakso'}
              </span>
              {currentMembership && (
                <span className="ml-2 rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-800">
                  Aktiivinen
                </span>
              )}
            </p>
            {joinedDate && (
              <p className="text-xs text-gray-500">
                Jäsen alkaen {joinedDate}
              </p>
            )}
          </div>
          <Button to="/asiakas/jasenyys" variant="light">
            Hallinnoi jäsenyyttä
          </Button>
        </div>
      </section>
    </div>
  );
}

export default CustomerProfile;
