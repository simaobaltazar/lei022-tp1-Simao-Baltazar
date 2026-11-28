import { useState } from "react";
import { createUser } from "../api";
import { validateUser } from "../utils";
import FormField from "../components/FormField";

function NewUserPage({ onCreated }) {
  const [nameUser, setNameUser] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setSaveError("");

    const newErrors = validateUser(nameUser, email);
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      return;
    }

    setSaving(true);
    try {
      const created = await createUser({ nameUser: nameUser.trim(), email: email.trim() });
      onCreated(created);
    } catch (error) {
      setSaveError(error.message);
      setSaving(false);
    }
  }

  return (
    <main className="container">
      <h1>Novo utilizador</h1>
      <p className="muted">Depois de criado, passa a ser o utilizador do painel.</p>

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

        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? "A criar…" : "Criar utilizador"}
        </button>

        {saveError && (
          <p className="field-error" role="alert">
            {saveError}
          </p>
        )}
      </form>
    </main>
  );
}

export default NewUserPage;