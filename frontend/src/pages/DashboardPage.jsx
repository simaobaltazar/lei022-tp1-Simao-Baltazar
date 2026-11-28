import { useEffect, useState } from "react";
import { getUser } from "../api";
import SummaryCards from "../components/SummaryCards";
import SubscriptionTable from "../components/SubscriptionTable";
import ConfirmModal from "../components/ConfirmModal";
import ServiceFormModal from "../components/ServiceFormModal";
import Empty from "../components/Empty";
import Spinner from "../components/Spinner"; 
import ErrorBox from "../components/ErrorBox"; 

const CURRENT_USER_ID = 1; 

function DashboardPage() {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("loading");
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [serviceToDelete, setServiceToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [serviceToEdit, setServiceToEdit] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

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

  function setServices(services) {
    setUser({ ...user, services });
  }

  function openCreateForm() {
    setServiceToEdit(null);
    setFormError("");
    setFormOpen(true);
  }

  function openEditForm(service) {
    setServiceToEdit(service);
    setFormError("");
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setServiceToEdit(null);
  }

  function handleSave(data) {
    const duplicate = user.services.some(
      (s) =>
        s.nameService.toLowerCase() === data.nameService.toLowerCase() &&
        s.id !== serviceToEdit?.id,
    );
    if (duplicate) {
      setFormError("Já tem uma subscrição com este nome.");
      return;
    }

    setFormError("");
    setSaving(true);
    setTimeout(() => {
      if (serviceToEdit) {
        setServices(
          user.services.map((s) =>
            s.id === serviceToEdit.id ? { ...s, ...data } : s,
          ),
        );
      } else {
        const newService = {
          id: Date.now(),
          ...data,
          joining: new Date().toISOString(),
        };
        setServices([...user.services, newService]);
      }
      setSaving(false);
      closeForm();
    }, 800);
  }

  function handleConfirmDelete() {
    setDeleting(true);
    setTimeout(() => {
      setServices(user.services.filter((s) => s.id !== serviceToDelete.id));
      setDeleting(false);
      setServiceToDelete(null);
    }, 800);
  }

  if (status === "loading") {
    return (
      <main className="container">
        <Spinner message="A carregar as subscrições…" />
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

  return (
    <main className="container">
      <div className="page-header">
        <div>
          <h1>Olá, {user.nameUser}</h1>
          <p className="muted">{user.email}</p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={openCreateForm}
        >
          + Nova subscrição
        </button>
      </div>

      <SummaryCards services={user.services} />

      {user.services.length === 0 ? (
        <Empty
          title="Ainda não tem subscrições"
          text="Adicione a primeira para começar a acompanhá-las aqui."
        >
          <button
            type="button"
            className="btn btn-primary"
            onClick={openCreateForm}
          >
            + Adicionar subscrição
          </button>
        </Empty>
      ) : (
        <SubscriptionTable
          services={user.services}
          onEdit={openEditForm}
          onDelete={(service) => setServiceToDelete(service)}
        />
      )}

      {formOpen && (
        <ServiceFormModal
          service={serviceToEdit}
          busy={saving}
          serverError={formError}
          onSave={handleSave}
          onCancel={closeForm}
        />
      )}

      {serviceToDelete && (
        <ConfirmModal
          title="Apagar subscrição"
          message={`Tem a certeza que quer apagar a subscrição ${serviceToDelete.nameService}?`}
          confirmLabel="Apagar"
          busy={deleting}
          onConfirm={handleConfirmDelete}
          onCancel={() => setServiceToDelete(null)}
        />
      )}
    </main>
  );
}

export default DashboardPage;
