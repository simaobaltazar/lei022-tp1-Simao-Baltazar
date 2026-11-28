import { useEffect, useState } from "react";
import { getUser, updateUser, deleteUser } from "../api";
import { formatDate } from "../utils";
import FormField from "../components/FormField";
import ConfirmModal from "../components/ConfirmModal";
import Spinner from "../components/Spinner";
import ErrorBox from "../components/ErrorBox";

const CURRENT_USER_ID = 1; // provisório: no passo C passa a ser o utilizador escolhido no menu

function validate(nameUser, email) {
  const errors = {};

  if (nameUser.trim() === "") {
    errors.nameUser = "O nome é obrigatório.";
  } else if (nameUser.length > 100) {
    errors.nameUser = "O nome tem no máximo 100 caracteres.";
  }

  if (email.trim() === "") {
    errors.email = "O email é obrigatório.";
  } else if (!/^\S+@\S+\.\S+$/.test(email)) {
    errors.email = "O email não é válido.";
  }

  return errors;
}

function SettingsPage() {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("loading");
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    getUser(CURRENT_USER_ID, controller.signal)
      .then((data) => {
        setUser(data);
        setStatus("ready");
      })
      .catch((error) => {
        if (error.name === "AbortError") return;
        setLoadError(error.message);
        setStatus("error");
      });

    return () => controller.abort();
  }, [reloadKey]);

  function reload() {
    setStatus("loading");
    setReloadKey(reloadKey + 1);
  }

  if (status === "loading") {
    return (
      <main className="container">
        <Spinner message="A carregar as definições…" />
      </main>
    );
  }

  if (status === "error") {
    return (
      <main className="container">
        <ErrorBox message={loadError} onRetry={reload} />
      </main>
    );
  }

  return <SettingsForm user={user} onUserChange={setUser} />;
}

// O formulário: só aparece quando o utilizador já chegou da API
function SettingsForm({ user, onUserChange }) {
  const [nameUser, setNameUser] = useState(user.nameUser);
  const [email, setEmail] = useState(user.email);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [saveError, setSaveError] = useState("");

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [deleted, setDeleted] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setSaveError("");

    const newErrors = validate(nameUser, email);
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      return;
    }

    setSaving(true);
    try {
      const updated = await updateUser(user.id, {
        nameUser: nameUser.trim(),
        email: email.trim(),
      });
      onUserChange({ ...user, ...updated });
      setMessage("Alterações guardadas.");
    } catch (error) {
      setSaveError(error.message);
    } finally {
      setSaving(false);
    }
  }

  function openDelete() {
    setDeleteError("");
    setConfirmOpen(true);
  }

  async function handleDeleteAccount() {
    setDeleteError("");
    setDeleting(true);
    try {
      await deleteUser(user.id);
      setConfirmOpen(false);
      setDeleted(true);
    } catch (error) {
      setDeleteError(error.message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <main className="container">
      <h1>Definições</h1>
      <p className="muted">
        ID {user.id} · Membro desde {formatDate(user.createdAt)}
      </p>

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

        <button
          type="submit"
          className="btn btn-primary"
          disabled={saving || deleted}
        >
          {saving ? "A guardar…" : "Guardar alterações"}
        </button>

        {message && (
          <p className="success-message" role="status">
            {message}
          </p>
        )}
        {saveError && (
          <p className="field-error" role="alert">
            {saveError}
          </p>
        )}
      </form>

      <section className="danger-zone">
        <h2>Apagar conta</h2>
        <p className="muted">
          Só é possível apagar a conta depois de remover todas as subscrições.
        </p>

        {deleted ? (
          <p className="success-message" role="status">
            Conta apagada.
          </p>
        ) : (
          <button type="button" className="btn btn-danger" onClick={openDelete}>
            Apagar conta
          </button>
        )}
      </section>

      {confirmOpen && (
        <ConfirmModal
          title="Apagar conta"
          message={`Tem a certeza que quer apagar a conta de ${user.nameUser}? Esta ação não pode ser desfeita.`}
          confirmLabel="Apagar conta"
          busy={deleting}
          error={deleteError}
          onConfirm={handleDeleteAccount}
          onCancel={() => setConfirmOpen(false)}
        />
      )}
    </main>
  );
}

export default SettingsPage;
