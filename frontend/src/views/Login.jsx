import {useState} from 'react';
import {useNavigate} from 'react-router';
import Button from '../components/Button';
import {
  getRouteForRole,
  loginRequest,
  registerRequest,
  setStoredAuth,
} from '../services/apiClient';

/**
 * Displays the login and customer registration form, redirecting users
 * to their role-specific dashboard after authentication.
 *
 * @param {Object} props - Component props.
 * @param {Function} [props.onLogin] - Callback to store authenticated user in App state.
 * @returns Login view.
 */
function Login({onLogin}) {
  const navigate = useNavigate();
  const [registering, setRegistering] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  /**
   * Handles backend JWT login / registration with role-based redirect,
   * falling back to offline demo routing when the local backend is not running.
   *
   * @param {Object} event - Form submission event.
   */
  async function handleLogin(event) {
    event.preventDefault();
    setErrorMessage('');
    setSubmitting(true);

    const trimmedEmail = email.trim();
    const result = registering
      ? await registerRequest(name.trim(), trimmedEmail, password)
      : await loginRequest(trimmedEmail, password);

    setSubmitting(false);

    if (result.online) {
      if (result.ok && result.user) {
        if (onLogin) {
          onLogin({token: result.token, user: result.user});
        }
        navigate(getRouteForRole(result.user.role));
        return;
      }
      setErrorMessage(
        result.error?.message ||
          (registering
            ? 'Rekisteröityminen epäonnistui. Tarkista tiedot.'
            : 'Kirjautuminen epäonnistui. Tarkista tiedot.')
      );
      return;
    }

    // Offline local-dev fallback when MariaDB/Express backend is not running
    const lowerEmail = trimmedEmail.toLowerCase();
    const demoRole = registering
      ? 'customer'
      : lowerEmail.startsWith('admin@')
        ? 'admin'
        : lowerEmail.startsWith('frontdesk@')
          ? 'frontdesk'
          : lowerEmail.startsWith('ohjaaja@')
            ? 'ohjaaja'
            : 'customer';
    const demoNames = {
      admin: 'Admin (Demo)',
      frontdesk: 'Frontdesk (Demo)',
      ohjaaja: 'Mikko Virtanen',
      customer: name.trim() || 'Asiakas (Demo)',
    };
    const demoSession = {
      token: 'demo-offline-token',
      user: {
        id: 0,
        name: demoNames[demoRole],
        email: trimmedEmail,
        role: demoRole,
      },
    };
    setStoredAuth(demoSession);
    if (onLogin) {
      onLogin(demoSession);
    }
    navigate(getRouteForRole(demoRole));
  }

  return (
    <div className="mx-auto mt-10 max-w-md">
      <div className="rounded-lg bg-white p-8 shadow-sm">
        <h1 className="mb-2 text-center text-3xl font-bold">
          {registering ? 'Rekisteröidy' : 'Kirjaudu'}
        </h1>
        <p className="mb-6 text-center text-gray-500">Tervetuloa MoveITiin!</p>

        {errorMessage && (
          <div
            role="alert"
            className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          {registering && (
            <div>
              <label htmlFor="name" className="mb-2 block font-medium">
                Nimi
              </label>
              <input
                id="name"
                name="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={100}
                required
                className="w-full rounded-md border border-gray-300 p-3"
              />
            </div>
          )}

          <div>
            <label htmlFor="email" className="mb-2 block font-medium">
              Sähköposti
            </label>
            <input
              id="email"
              name="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="demo@testi.com"
              required
              className="w-full rounded-md border border-gray-300 p-3"
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-2 block font-medium">
              Salasana
            </label>
            <input
              id="password"
              name="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={registering ? 8 : undefined}
              maxLength={registering ? 72 : undefined}
              required
              className="w-full rounded-md border border-gray-300 p-3"
            />
          </div>

          <Button type="submit" disabled={submitting} className="w-full">
            {submitting
              ? registering
                ? 'Luodaan tiliä...'
                : 'Kirjaudutaan...'
              : registering
                ? 'Luo käyttäjätili'
                : 'Kirjaudu sisään'}
          </Button>
        </form>

        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={() => {
              setRegistering((prev) => !prev);
              setErrorMessage('');
            }}
            className="cursor-pointer underline"
          >
            {registering
              ? 'Onko sinulla jo käyttäjätili? Kirjaudu'
              : 'Ei vielä käyttäjätiliä? Rekisteröidy'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Login;
