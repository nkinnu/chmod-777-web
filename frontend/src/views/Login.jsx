import {useNavigate} from 'react-router';
import Button from '../components/Button';

/**
 * Displays the login form.
 *
 * @returns Login view.
 */
function Login() {
  const navigate = useNavigate();

  /**
   * Handles demo login.
   *
   * @param {Object} event - Form submission event.
   */
  function handleLogin(event) {
    event.preventDefault();
    navigate('/asiakas');
  }

  return (
    <div className="max-w-md mx-auto mt-10">
      <div className="bg-white rounded-lg shadow-sm p-8">
        <h1 className="text-3xl font-bold text-center mb-2">Kirjaudu</h1>
        <p className="text-center text-gray-500 mb-6">Tervetuloa MoveITiin!</p>
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label htmlFor="email" className="block font-medium mb-2">
              Sähköposti
            </label>
            <input
              id="email"
              type="email"
              placeholder="demo@testi.com"
              required
              className="w-full border border-gray-300 rounded-md p-3"
            />
          </div>
          <div>
            <label htmlFor="password" className="block font-medium mb-2">
              Salasana
            </label>
            <input
              id="password"
              type="password"
              required
              className="w-full border border-gray-300 rounded-md p-3"
            />
          </div>
          <Button type="submit" className="w-full">
            Kirjaudu sisään
          </Button>
        </form>
      </div>
    </div>
  );
}

export default Login;
