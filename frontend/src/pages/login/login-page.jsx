import { useState } from 'react';
import { login, register } from '../../services/auth-service.js';
import './login-page.css';

const LoginPage = ({ onLogin }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [form, setForm] = useState({ username: '', email: '', password: '' });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    setError('');
    setIsLoading(true);
    try {
      const data = isRegistering
        ? await register(form)
        : await login({ email: form.email, password: form.password });
      onLogin(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-page__card">
        <h1 className="login-page__title">Focus Room</h1>
        <p className="login-page__subtitle">Study together, stay focused.</p>

        <div className="login-page__tabs">
          <button
            className={`login-page__tab ${!isRegistering ? 'login-page__tab--active' : ''}`}
            onClick={() => setIsRegistering(false)}
          >
            Login
          </button>
          <button
            className={`login-page__tab ${isRegistering ? 'login-page__tab--active' : ''}`}
            onClick={() => setIsRegistering(true)}
          >
            Register
          </button>
        </div>

        <div className="login-page__form">
          {isRegistering && (
            <input
              type="text"
              name="username"
              placeholder="Username"
              value={form.username}
              onChange={handleChange}
            />
          )}
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
          />
          {error && <p className="login-page__error">{error}</p>}
          <button
            className="login-page__submit"
            onClick={handleSubmit}
            disabled={isLoading}
          >
            {isLoading ? 'Please wait...' : isRegistering ? 'Create Account' : 'Sign In'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;