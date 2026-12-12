import { useState } from "react";
import { Routes, Route, Navigate, useNavigate, useLocation } from "react-router-dom";
import { getSession, saveSession, clearSession } from "./api";
import Navbar from "./components/Navbar";
import DashboardPage from "./pages/DashboardPage";
import SearchPage from "./pages/SearchPage";
import SettingsPage from "./pages/SettingsPage";
import UsersPage from "./pages/UsersPage";
import NotFoundPage from "./pages/NotFoundPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";

function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthPage =
    location.pathname === "/login" || location.pathname === "/register";

  const [session, setSession] = useState(getSession());

  function handleLogin(newSession) {
    saveSession(newSession);
    setSession(newSession);
    navigate("/");
  }

  function handleLogout() {
    clearSession();
    setSession(null);
    navigate("/login");
  }

  function handleUserUpdated(user) {
    const newSession = { ...session, user: { ...session.user, ...user } };
    saveSession(newSession);
    setSession(newSession);
  }

  if (!session && !isAuthPage) {
    return <Navigate to="/login" replace />;
  }

  if (session && isAuthPage) {
    return <Navigate to="/" replace />;
  }

  return (
    <>
      {!isAuthPage && <Navbar user={session.user} onLogout={handleLogout} />}
      <Routes>
        <Route path="/" element={<DashboardPage userId={session?.user.id} />} />
        <Route path="/search" element={<SearchPage />} />
        <Route
          path="/settings"
          element={
            <SettingsPage
              userId={session?.user.id}
              onUserUpdated={handleUserUpdated}
              onUserDeleted={handleLogout}
            />
          }
        />
        <Route path="/users" element={<UsersPage />} />
        <Route path="/login" element={<LoginPage onLogin={handleLogin} />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}

export default App;