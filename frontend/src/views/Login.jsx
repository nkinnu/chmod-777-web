import {useState} from 'react';
import {useNavigate} from 'react-router';
import Button from '../components/Button';
import {fetchData} from '../utils/api';

/**
 * Displays the login and registration form.
 *
 * @param {Object} props - Component props.
 * @param {Function} props.onLogin - Login handler.
 * @returns Login view.
 */
function Login({onLogin}) {
  const navigate = useNavigate();
  const [registering, setRegistering] = useState(false);

  /**
   * Handles login and registration.
   *
   * @param {Object} event - Form submission event.
   */
  async function handleLogin(event) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    const credentials = {
      email: formData.get('email'),
      password: formData.get('password'),
    };

    if (registering) {
      credentials.name = formData.get('name');
    }

    const endpoint = registering ? '/auth/register' : '/auth/login';

    try {
      const result = await fetchData(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });

      onLogin(result);
      navigate('/asiakas');
    } catch (error) {
      alert(error.message);
    }
  }

  return (
    <div className="max-w-md mx-auto mt-10">
      <div className="bg-white rounded-lg shadow-sm p-8">
        <h1 className="text-3xl font-bold text-center mb-2">
          {registering ? 'Rekisteröidy' : 'Kirjaudu'}
        </h1>
        <p className="text-center text-gray-500 mb-6">Tervetuloa MoveITiin!</p>
        <form onSubmit={handleLogin} className="space-y-4">
          {registering && (
            <div>
              <label htmlFor="name" className="block font-medium mb-2">
                Nimi
              </label>
              <input
                id="name"
                name="name"
                type="text"
                maxLength={100}
                required
                className="w-full border border-gray-300 rounded-md p-3"
              />
            </div>
          )}

          <div>
            <label htmlFor="email" className="block font-medium mb-2">
              Sähköposti
            </label>
            <input
              id="email"
              name="email"
              type="email"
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
              name="password"
              type="password"
              minLength={registering ? 8 : undefined}
              maxLength={registering ? 72 : undefined}
              required
              className="w-full border border-gray-300 rounded-md p-3"
            />
          </div>

          <Button type="submit" className="w-full">
            {registering ? 'Luo käyttäjätili' : 'Kirjaudu sisään'}
          </Button>
        </form>

        <div className="text-center mt-4">
          <button
            type="button"
            onClick={() => setRegistering(!registering)}
            className="underline cursor-pointer"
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
