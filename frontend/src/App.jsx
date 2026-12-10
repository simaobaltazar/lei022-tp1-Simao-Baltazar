import { useEffect, useState } from "react";
import {
  Routes,
  Route,
  Link,
  useNavigate,
  useLocation,
} from "react-router-dom";
import { listUsers } from "./api";
import Navbar from "./components/Navbar";
import Spinner from "./components/Spinner";
import ErrorBox from "./components/ErrorBox";
import Empty from "./components/Empty";
import DashboardPage from "./pages/DashboardPage";
import SearchPage from "./pages/SearchPage";
import SettingsPage from "./pages/SettingsPage";
import NewUserPage from "./pages/NewUserPage";
import NotFoundPage from "./pages/NotFoundPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";

function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthPage =
    location.pathname === "/login" || location.pathname === "/register";

  const [users, setUsers] = useState([]);
  const [status, setStatus] = useState("loading");
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [selectedUserId, setSelectedUserId] = useState(null);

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
  }, [reloadKey]);

  function reload() {
    setStatus("loading");
    setReloadKey(reloadKey + 1);
  }

  const currentUser =
    users.find((u) => u.id === selectedUserId) || users[0] || null;

  function handleUserCreated(user) {
    setUsers([...users, user]);
    setSelectedUserId(user.id);
    navigate("/");
  }

  function handleUserUpdated(user) {
    setUsers(users.map((u) => (u.id === user.id ? { ...u, ...user } : u)));
  }

  function handleUserDeleted(id) {
    setUsers(users.filter((u) => u.id !== id));
    setSelectedUserId(null);
    navigate("/");
  }

  function userPage(page) {
    if (status === "loading") {
      return (
        <main className="container">
          <Spinner message="A carregar os utilizadores…" />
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
    if (!currentUser) {
      return (
        <main className="container">
          <Empty
            title="Ainda não há utilizadores"
            text="Crie o primeiro para começar."
          >
            <Link to="/users/new" className="btn btn-primary">
              + Novo utilizador
            </Link>
          </Empty>
        </main>
      );
    }
    return page;
  }

  return (
    <>
      {!isAuthPage && (
        <Navbar
          users={users}
          currentUser={currentUser}
          onSelectUser={setSelectedUserId}
        />
      )}
      <Routes>
        <Route
          path="/"
          element={userPage(
            <DashboardPage key={currentUser?.id} userId={currentUser?.id} />,
          )}
        />
        <Route path="/search" element={<SearchPage users={users} />} />
        <Route
          path="/settings"
          element={userPage(
            <SettingsPage
              key={currentUser?.id}
              userId={currentUser?.id}
              onUserUpdated={handleUserUpdated}
              onUserDeleted={handleUserDeleted}
            />,
          )}
        />
        <Route
          path="/users/new"
          element={<NewUserPage onCreated={handleUserCreated} />}
        />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}

export default App;
