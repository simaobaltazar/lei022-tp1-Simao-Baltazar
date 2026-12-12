import { useEffect, useState } from "react";
import { listUsers } from "../api";
import Spinner from "../components/Spinner";
import ErrorBox from "../components/ErrorBox";

function UsersPage() {
  const [users, setUsers] = useState([]);
  const [status, setStatus] = useState("loading");
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    listUsers(controller.signal)
      .then((data) => {
        setUsers(data);
        setStatus("ready");
      })
      .catch((error) => {
        if (error.name === "AbortError") return;
        setLoadError(error.message);
        setStatus("error");
      });

    return () => controller.abort();
  }, []);

  return (
    <main className="container">
      <h1>Utilizadores</h1>

      {status === "loading" && <Spinner message="A carregar os utilizadores…" />}
      {status === "error" && <ErrorBox message={loadError} />}

      {status === "ready" && (
        <table className="services-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nome</th>
              <th>Email</th>
              <th>Papel</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td>{u.nameUser}</td>
                <td>{u.email}</td>
                <td>{u.role}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}

export default UsersPage;