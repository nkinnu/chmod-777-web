import {useEffect, useRef, useState} from 'react';
import Button from './Button';
import {
  apiRequest,
  fetchMe,
  getStoredAuth,
  setStoredAuth,
} from '../services/apiClient';

const PREFS_STORAGE_PREFIX = 'moveit_account_prefs_v1:';

const ROLE_LABELS = {
  customer: 'Asiakas',
  ohjaaja: 'Ohjaaja',
  instructor: 'Ohjaaja',
  frontdesk: 'Frontdesk',
  admin: 'Admin',
};

function formatRoleLabel(role) {
  if (!role) {
    return 'Käyttäjä';
  }
  return ROLE_LABELS[role.toLowerCase()] || role;
}

function getPrefsKey(identifier) {
  return `${PREFS_STORAGE_PREFIX}${String(identifier || 'default').toLowerCase()}`;
}

/**
 * Loads user-scoped UI preferences (language and notification toggles) from localStorage.
 *
 * @param {string | number} identifier - User ID, email, or role fallback.
 * @param {Object} defaults - Default preference values.
 * @returns {{language: string, notifications: Object}} Loaded preferences.
 */
function loadUserPrefs(identifier, defaults) {
  try {
    const raw = window.localStorage.getItem(getPrefsKey(identifier));
    if (!raw) {
      return {
        language: defaults.language || 'fi',
        notifications: {
          emailAlerts: true,
          scheduleChanges: true,
          ...(defaults.notifications || {}),
        },
      };
    }
    const parsed = JSON.parse(raw);
    return {
      language: parsed.language || defaults.language || 'fi',
      notifications: {
        emailAlerts: true,
        scheduleChanges: true,
        ...(defaults.notifications || {}),
        ...(parsed.notifications || {}),
      },
    };
  } catch {
    return {
      language: defaults.language || 'fi',
      notifications: {
        emailAlerts: true,
        scheduleChanges: true,
        ...(defaults.notifications || {}),
      },
    };
  }
}

function saveUserPrefs(identifier, prefs) {
  try {
    window.localStorage.setItem(getPrefsKey(identifier), JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors.
  }
}

/**
 * Reusable account settings component for any user role (Admin, Frontdesk, Ohjaaja, Customer).
 * Loads and saves personal profile details and passwords to MariaDB via /api/v1/auth/me
 * and /api/v1/auth/password, keeping UI preferences in per-user localStorage.
 *
 * @param {Object} props - Component props.
 * @param {Object} [props.initialUser] - Initial user profile values.
 * @param {string} [props.title='Tiliasetukset'] - Page heading.
 * @param {string} [props.subtitle] - Page subtitle.
 * @param {Function} [props.onUserUpdated] - Callback invoked with updated user object after DB save.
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
  title = 'Tiliasetukset',
  subtitle = 'Hallinnoi oman käyttäjätilisi tietoja, salasanaa ja ilmoitusasetuksia.',
  onUserUpdated,
}) {
  const prefsId = initialUser?.id || initialUser?.email || initialUser?.role;
  const onUserUpdatedRef = useRef(onUserUpdated);

  useEffect(() => {
    onUserUpdatedRef.current = onUserUpdated;
  }, [onUserUpdated]);

  const [account, setAccount] = useState(() => {
    const prefs = loadUserPrefs(prefsId, initialUser);
    return {
      name: initialUser?.name || '',
      email: initialUser?.email || '',
      phone: initialUser?.phone || '',
      role: formatRoleLabel(initialUser?.role),
      language: prefs.language,
      notifications: prefs.notifications,
    };
  });

  const [savingProfile, setSavingProfile] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState({
    type: '',
    text: '',
  });

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordFeedback, setPasswordFeedback] = useState({
    type: '',
    text: '',
  });

  // Hydrate live profile fields from MariaDB (/api/v1/auth/me) when logged in.
  useEffect(() => {
    const session = getStoredAuth();
    if (!session?.token) {
      return;
    }

    let cancelled = false;

    fetchMe()
      .then((res) => {
        if (cancelled || !res.ok || !res.data) {
          return;
        }
        const liveUser = res.data;
        const prefs = loadUserPrefs(liveUser.id || liveUser.email, initialUser);

        setAccount({
          name: liveUser.name || '',
          email: liveUser.email || '',
          phone: liveUser.phone || '',
          role: formatRoleLabel(liveUser.role),
          language: prefs.language,
          notifications: prefs.notifications,
        });

        setStoredAuth({token: session.token, user: liveUser});
        if (onUserUpdatedRef.current) {
          onUserUpdatedRef.current(liveUser);
        }
      })
      .catch(() => {
        // Keep initial state when offline.
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSaveProfile = async (event) => {
    event.preventDefault();
    setProfileFeedback({type: '', text: ''});

    const trimmedName = account.name.trim();
    const trimmedEmail = account.email.trim();
    const trimmedPhone = account.phone.trim();

    if (!trimmedName || !trimmedEmail) {
      setProfileFeedback({
        type: 'error',
        text: 'Nimi ja sähköposti ovat pakollisia tietoja.',
      });
      return;
    }

    setSavingProfile(true);
    const session = getStoredAuth();

    saveUserPrefs(session?.user?.id || trimmedEmail || prefsId, {
      language: account.language,
      notifications: account.notifications,
    });

    if (!session?.token) {
      setSavingProfile(false);
      setProfileFeedback({
        type: 'success',
        text: 'Tilin tiedot tallennettu paikallisesti (demo-tila).',
      });
      return;
    }

    const res = await apiRequest('/auth/me', {
      method: 'PATCH',
      body: {
        name: trimmedName,
        email: trimmedEmail,
        phone: trimmedPhone,
      },
    });

    setSavingProfile(false);

    if (res.online && !res.ok) {
      const detail = res.error?.details?.[0]?.issue;
      setProfileFeedback({
        type: 'error',
        text: detail || res.error?.message || 'Tietojen tallennus epäonnistui.',
      });
      return;
    }

    if (res.ok && res.data) {
      const updatedUser = res.data;
      setAccount((prev) => ({
        ...prev,
        name: updatedUser.name || '',
        email: updatedUser.email || '',
        phone: updatedUser.phone || '',
        role: formatRoleLabel(updatedUser.role),
      }));
      setStoredAuth({token: session.token, user: updatedUser});
      if (onUserUpdatedRef.current) {
        onUserUpdatedRef.current(updatedUser);
      }
      setProfileFeedback({
        type: 'success',
        text: 'Tilin tiedot tallennettu tietokantaan.',
      });
      return;
    }

    setProfileFeedback({
      type: 'error',
      text: 'Yhteyttä palvelimeen ei saatu. Tiedot eivät tallentuneet tietokantaan.',
    });
  };

  const handleChangePassword = async (event) => {
    event.preventDefault();
    setPasswordFeedback({type: '', text: ''});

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

    const session = getStoredAuth();
    if (!session?.token) {
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordFeedback({
        type: 'error',
        text: 'Kirjaudu sisään vaihtaaksesi salasanan.',
      });
      return;
    }

    setSavingPassword(true);
    const res = await apiRequest('/auth/password', {
      method: 'PATCH',
      body: {currentPassword, newPassword},
    });
    setSavingPassword(false);

    if (res.online && !res.ok) {
      const detail = res.error?.details?.[0]?.issue;
      setPasswordFeedback({
        type: 'error',
        text: detail || res.error?.message || 'Salasanan vaihto epäonnistui.',
      });
      return;
    }

    if (res.ok) {
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordFeedback({
        type: 'success',
        text: 'Salasana vaihdettu ja tallennettu tietokantaan.',
      });
      return;
    }

    setPasswordFeedback({
      type: 'error',
      text: 'Yhteyttä palvelimeen ei saatu. Salasanaa ei voitu vaihtaa.',
    });
  };

  const handleNotificationToggle = (key) => {
    const nextNotifications = {
      ...account.notifications,
      [key]: !account.notifications[key],
    };
    const next = {
      ...account,
      notifications: nextNotifications,
    };
    setAccount(next);
    const session = getStoredAuth();
    saveUserPrefs(session?.user?.id || account.email || prefsId, {
      language: next.language,
      notifications: nextNotifications,
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-dark">{title}</h1>
        <p className="mt-1 text-sm text-gray-600">{subtitle}</p>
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
                placeholder="040 123 4567"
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

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Button type="submit" disabled={savingProfile}>
              {savingProfile ? 'Tallennetaan...' : 'Tallenna tiedot'}
            </Button>
            {profileFeedback.text && (
              <span
                role="status"
                className={`text-xs font-semibold ${
                  profileFeedback.type === 'error'
                    ? 'text-red-700'
                    : 'text-green-700'
                }`}
              >
                {profileFeedback.text}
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
              <Button type="submit" disabled={savingPassword}>
                {savingPassword ? 'Vaihdetaan...' : 'Vaihda salasana'}
              </Button>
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
                    Ilmoita muutoksista varattuihin tai ohjattuihin tunteihin.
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
