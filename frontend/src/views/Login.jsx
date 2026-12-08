import {useState} from 'react';
import {useNavigate} from 'react-router';
import Button from '../components/Button';
import {
  getRouteForRole,
  loginRequest,
  setStoredAuth,
} from '../services/apiClient';

/**
 * Displays the login form and redirects users to their role-specific dashboard.
 *
 * @returns Login view.
 */
function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  /**
   * Handles backend JWT login with role-based redirect, falling back to demo
   * routing when the local backend is not running.
   *
   * @param {Object} event - Form submission event.
   */
  async function handleLogin(event) {
    event.preventDefault();
    setErrorMessage('');
    setSubmitting(true);

    const result = await loginRequest(email.trim(), password);
    setSubmitting(false);

    if (result.online) {
      if (result.ok && result.user) {
        navigate(getRouteForRole(result.user.role));
        return;
      }
      setErrorMessage(
        result.error?.message || 'Kirjautuminen epäonnistui. Tarkista tiedot.'
      );
      return;
    }

    // Offline local-dev fallback when MariaDB/Express backend is not running
    const lowerEmail = email.trim().toLowerCase();
    const demoRole = lowerEmail.startsWith('admin@')
      ? 'admin'
      : lowerEmail.startsWith('frontdesk@')
        ? 'frontdesk'
        : 'customer';
    const demoNames = {
      admin: 'Admin (Demo)',
      frontdesk: 'Frontdesk (Demo)',
      customer: 'Asiakas (Demo)',
    };
    setStoredAuth({
      token: 'demo-offline-token',
      user: {
        id: 0,
        name: demoNames[demoRole],
        email: email.trim(),
        role: demoRole,
      },
    });
    navigate(getRouteForRole(demoRole));
  }

  return (
    <div className="mx-auto mt-10 max-w-md">
      <div className="rounded-lg bg-white p-8 shadow-sm">
        <h1 className="mb-2 text-center text-3xl font-bold">Kirjaudu</h1>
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
          <div>
            <label htmlFor="email" className="mb-2 block font-medium">
              Sähköposti
            </label>
            <input
              id="email"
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
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full rounded-md border border-gray-300 p-3"
            />
          </div>
          <Button type="submit" disabled={submitting} className="w-full">
            {submitting ? 'Kirjaudutaan...' : 'Kirjaudu sisään'}
          </Button>
        </form>
      </div>
    </div>
  );
}

export default Login;
