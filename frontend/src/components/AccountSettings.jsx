import {useState} from 'react';
import Button from './Button';

const ACCOUNT_STORAGE_KEY = 'moveit_account_settings_v1';

/**
 * Loads mock account profile and preference settings from localStorage.
 *
 * @param {Object} defaults - Default account values.
 * @returns {Object} Loaded settings object.
 */
function loadAccountSettings(defaults) {
  try {
    const raw = window.localStorage.getItem(ACCOUNT_STORAGE_KEY);
    if (!raw) {
      return defaults;
    }
    const parsed = JSON.parse(raw);
    return {
      ...defaults,
      ...parsed,
      notifications: {
        ...defaults.notifications,
        ...(parsed.notifications || {}),
      },
    };
  } catch {
    return defaults;
  }
}

/**
 * Reusable account settings component for any user role (Admin, Frontdesk, Ohjaaja, Customer).
 * Covers personal profile details, password change, and notification/language preferences.
 *
 * @param {Object} props - Component props.
 * @param {Object} [props.initialUser] - Default user profile values before backend auth is connected.
 * @returns AccountSettings component.
 */
function AccountSettings({
  initialUser = {
    name: 'Laura Mäkinen',
    email: 'laura.makinen@moveit.fi',
    phone: '040 555 0101',
    role: 'Admin',
    language: 'fi',
    notifications: {
      emailAlerts: true,
      scheduleChanges: true,
    },
  },
}) {
  const [account, setAccount] = useState(() =>
    loadAccountSettings(initialUser)
  );
  const [profileFeedback, setProfileFeedback] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordFeedback, setPasswordFeedback] = useState({
    type: '',
    text: '',
  });

  const persistAccount = (next) => {
    setAccount(next);
    try {
      window.localStorage.setItem(ACCOUNT_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors.
    }
  };

  const handleSaveProfile = (event) => {
    event.preventDefault();
    persistAccount(account);
    setProfileFeedback('Tilin tiedot tallennettu.');
  };

  const handleChangePassword = (event) => {
    event.preventDefault();
    if (newPassword.length < 8) {
      setPasswordFeedback({
        type: 'error',
        text: 'Uuden salasanan tulee olla vähintään 8 merkkiä pitkä.',
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordFeedback({
        type: 'error',
        text: 'Uudet salasanat eivät täsmää.',
      });
      return;
    }

    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setPasswordFeedback({
      type: 'success',
      text: 'Salasana päivitetty (demo — kytketään backend-autentikaatioon).',
    });
  };

  const handleNotificationToggle = (key) => {
    const next = {
      ...account,
      notifications: {
        ...account.notifications,
        [key]: !account.notifications[key],
      },
    };
    persistAccount(next);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-dark">Tiliasetukset</h1>
        <p className="mt-1 text-sm text-gray-600">
          Hallinnoi oman käyttäjätilisi tietoja, salasanaa ja ilmoitusasetuksia.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Profile details */}
        <form
          onSubmit={handleSaveProfile}
          className="rounded-xl border border-black/5 bg-white p-6 shadow-sm"
        >
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="text-xl font-bold text-dark">Omat tiedot</h2>
            <span className="rounded-full bg-background px-3 py-1 text-xs font-semibold text-dark">
              Rooli: {account.role}
            </span>
          </div>

          <div className="space-y-4">
            <div>
              <label
                htmlFor="account-name"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Nimi
              </label>
              <input
                id="account-name"
                type="text"
                value={account.name}
                onChange={(e) =>
                  setAccount((prev) => ({...prev, name: e.target.value}))
                }
                required
                className="w-full rounded-md border border-gray-300 p-2.5 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="account-email"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Sähköposti
              </label>
              <input
                id="account-email"
                type="email"
                value={account.email}
                onChange={(e) =>
                  setAccount((prev) => ({...prev, email: e.target.value}))
                }
                required
                className="w-full rounded-md border border-gray-300 p-2.5 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="account-phone"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Puhelinnumero
              </label>
              <input
                id="account-phone"
                type="tel"
                value={account.phone}
                onChange={(e) =>
                  setAccount((prev) => ({...prev, phone: e.target.value}))
                }
                className="w-full rounded-md border border-gray-300 p-2.5 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="account-language"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Käyttöliittymän kieli
              </label>
              <select
                id="account-language"
                value={account.language}
                onChange={(e) =>
                  setAccount((prev) => ({...prev, language: e.target.value}))
                }
                className="w-full rounded-md border border-gray-300 bg-white py-2.5 pl-2.5 pr-9 text-sm"
              >
                <option value="fi">Suomi</option>
                <option value="en">English</option>
              </select>
            </div>
          </div>

          <div className="mt-5 flex items-center gap-3">
            <Button type="submit">Tallenna tiedot</Button>
            {profileFeedback && (
              <span role="status" className="text-xs font-semibold text-green-700">
                {profileFeedback}
              </span>
            )}
          </div>
        </form>

        {/* Password & notifications */}
        <div className="space-y-6">
          <form
            onSubmit={handleChangePassword}
            className="rounded-xl border border-black/5 bg-white p-6 shadow-sm"
          >
            <h2 className="mb-4 text-xl font-bold text-dark">
              Salasanan vaihto
            </h2>

            <div className="space-y-3.5">
              <div>
                <label
                  htmlFor="current-password"
                  className="mb-1 block text-sm font-medium text-gray-700"
                >
                  Nykyinen salasana
                </label>
                <input
                  id="current-password"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                  className="w-full rounded-md border border-gray-300 p-2.5 text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="new-password"
                  className="mb-1 block text-sm font-medium text-gray-700"
                >
                  Uusi salasana (väh. 8 merkkiä)
                </label>
                <input
                  id="new-password"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  className="w-full rounded-md border border-gray-300 p-2.5 text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="confirm-password"
                  className="mb-1 block text-sm font-medium text-gray-700"
                >
                  Vahvista uusi salasana
                </label>
                <input
                  id="confirm-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="w-full rounded-md border border-gray-300 p-2.5 text-sm"
                />
              </div>
            </div>

            {passwordFeedback.text && (
              <p
                role="status"
                className={`mt-3 text-xs font-semibold ${
                  passwordFeedback.type === 'error'
                    ? 'text-red-700'
                    : 'text-green-700'
                }`}
              >
                {passwordFeedback.text}
              </p>
            )}

            <div className="mt-4">
              <Button type="submit">Vaihda salasana</Button>
            </div>
          </form>

          <section className="rounded-xl border border-black/5 bg-white p-6 shadow-sm">
            <h2 className="mb-3 text-xl font-bold text-dark">
              Ilmoitusasetukset
            </h2>

            <div className="space-y-3 text-sm">
              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-gray-200 bg-background/60 p-3.5">
                <div>
                  <p className="font-semibold text-dark">
                    Sähköposti-ilmoitukset
                  </p>
                  <p className="text-xs text-gray-500">
                    Tärkeät tilin ja järjestelmän ilmoitukset sähköpostiin.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={Boolean(account.notifications?.emailAlerts)}
                  onChange={() => handleNotificationToggle('emailAlerts')}
                  className="h-4 w-4 accent-dark"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-gray-200 bg-background/60 p-3.5">
                <div>
                  <p className="font-semibold text-dark">
                    Aikataulu- ja tuntimuutokset
                  </p>
                  <p className="text-xs text-gray-500">
                    Ilmoita muutoksista ohjattuihin tunteihin ja vuoroihin.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={Boolean(account.notifications?.scheduleChanges)}
                  onChange={() => handleNotificationToggle('scheduleChanges')}
                  className="h-4 w-4 accent-dark"
                />
              </label>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default AccountSettings;
