import { useEffect, useState } from "react";
import { listServices } from "../api";
import SubscriptionTable from "../components/SubscriptionTable";
import Spinner from "../components/Spinner";
import ErrorBox from "../components/ErrorBox";

function SearchPage({ users }) {
  const [text, setText] = useState("");
  const [search, setSearch] = useState("");

  const [results, setResults] = useState([]);
  const [status, setStatus] = useState("loading");
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    listServices(search, controller.signal)
      .then((data) => {
        setResults(data);
        setStatus("ready");
      })
      .catch((error) => {
        if (error.name === "AbortError") return;
        setLoadError(error.message);
        setStatus("error");
      });

    return () => controller.abort();
  }, [search, reloadKey]);

  function handleSubmit(event) {
    event.preventDefault();
    setStatus("loading");
    setSearch(text.trim());
  }

  function reload() {
    setStatus("loading");
    setReloadKey(reloadKey + 1);
  }

  return (
    <main className="container">
      <h1>Pesquisar subscrições</h1>

      <form className="search-form" onSubmit={handleSubmit}>
        <label htmlFor="search">Nome do serviço</label>
        <div className="search-row">
          <input
            id="search"
            type="search"
            className="input"
            placeholder="Netflix"
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
          <button
            type="submit"
            className="btn btn-primary"
            disabled={status === "loading"}
          >
            Pesquisar
          </button>
        </div>
      </form>

      {status === "loading" && <Spinner message="A pesquisar…" />}

      {status === "error" && <ErrorBox message={loadError} onRetry={reload} />}

      {status === "ready" &&
        (results.length === 0 ? (
          <p className="muted">Nenhuma subscrição chamada "{search}".</p>
        ) : (
          <SubscriptionTable services={results} users={users}/>
        ))}
    </main>
  );
}

export default SearchPage;
