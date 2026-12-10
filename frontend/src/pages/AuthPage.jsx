import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

const COPY = {
  login: {
    title: 'Вход',
    submit: 'Войти',
    hint: 'Нет аккаунта?',
    linkText: 'Зарегистрироваться',
    linkTo: '/register',
  },
  register: {
    title: 'Регистрация',
    submit: 'Создать аккаунт',
    hint: 'Уже есть аккаунт?',
    linkText: 'Войти',
    linkTo: '/login',
  },
};

export default function AuthPage({ mode }) {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const copy = COPY[mode];

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      await (mode === 'login' ? login : register)(email, password);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <form className="panel auth-form" onSubmit={handleSubmit}>
        <h1>{copy.title}</h1>

        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </label>

        <label>
          Пароль
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            minLength={6}
            required
          />
        </label>

        {error && <p className="error" role="alert">{error}</p>}

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Подождите…' : copy.submit}
        </button>

        <p className="hint">
          {copy.hint} <Link to={copy.linkTo}>{copy.linkText}</Link>
        </p>
      </form>
    </main>
  );
}
