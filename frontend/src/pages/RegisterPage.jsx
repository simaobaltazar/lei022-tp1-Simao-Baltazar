import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import FormField from "../components/FormField";
import { validateUser } from "../utils";
import { register } from "../api";

function RegisterPage() {
  const navigate = useNavigate();

  const [nameUser, setNameUser] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [registerError, setRegisterError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setRegisterError("");

    const newErrors = validateUser(nameUser, email);
    if (password.length < 8) {
      newErrors.password = "A password tem de ter pelo menos 8 caracteres.";
    }
    if (confirm !== password) {
      newErrors.confirm = "As passwords não coincidem.";
    }
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      return;
    }

    setLoading(true);
    try {
      await register({ nameUser: nameUser.trim(), email: email.trim(), password });
      navigate("/login");
    } catch (error) {
      setRegisterError(error.message);
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <img src="/logo-mysubs.png" alt="MySubs" className="auth-logo" />

      <section className="auth-card">
        <h1>Criar conta</h1>
        <p className="muted">Comece a acompanhar as suas subscrições.</p>

        <form className="form" onSubmit={handleSubmit} noValidate>
          <FormField
            id="nameUser"
            label="Nome"
            value={nameUser}
            onChange={(event) => setNameUser(event.target.value)}
            error={errors.nameUser}
          />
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
          <FormField
            id="confirm"
            label="Confirmar password"
            type="password"
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            error={errors.confirm}
          />

          {registerError && (
            <p className="field-error" role="alert">
              {registerError}
            </p>
          )}

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "A criar…" : "Criar conta"}
          </button>
        </form>

        <p className="auth-footer">
          Já tem conta? <Link to="/login">Entrar</Link>
        </p>
      </section>
    </main>
  );
}

export default RegisterPage;