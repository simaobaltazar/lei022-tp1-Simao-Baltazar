import { useState } from "react";
import { Link } from "react-router-dom";
import FormField from "../components/FormField";
import { login } from "../api";

function LoginPage({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [loginError, setLoginError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setLoginError("");

    const newErrors = {};
    if (email.trim() === "") newErrors.email = "O email é obrigatório.";
    if (password === "") newErrors.password = "A password é obrigatória.";
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      return;
    }

    setLoading(true);
    try {
      const session = await login({ email: email.trim(), password });
      onLogin(session);
    } catch (error) {
      setLoginError(error.message);
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <img src="/logo-mysubs.png" alt="MySubs" className="auth-logo" />

      <section className="auth-card">
        <h1>Entrar</h1>
        <p className="muted">Aceda às suas subscrições.</p>

        <form className="form" onSubmit={handleSubmit} noValidate>
          <FormField
            id="email"
            label="Email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            error={errors.email}
          />
          <FormField
            id="password"
            label="Password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            error={errors.password}
          />

          {loginError && (
            <p className="field-error" role="alert">
              {loginError}
            </p>
          )}

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "A entrar…" : "Entrar"}
          </button>
        </form>

        <p className="auth-footer">
          Ainda não tem conta? <Link to="/register">Criar conta</Link>
        </p>
      </section>
    </main>
  );
}

export default LoginPage;