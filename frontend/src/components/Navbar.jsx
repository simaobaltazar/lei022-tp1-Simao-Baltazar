import { NavLink } from "react-router-dom";

function Navbar({ user, onLogout }) {
  return (
    <header className="navbar">
      <span className="brand">
        <img src="/logo-mysubs.png" alt="MySubs" className="brand-logo" />
      </span>

      <nav className="navbar-links" aria-label="Navegação principal">
        <NavLink to="/" end>
          Painel
        </NavLink>
        <NavLink to="/search">Pesquisar</NavLink>
        <NavLink to="/settings">Definições</NavLink>
        {user.role === "ADMIN" && <NavLink to="/users">Utilizadores</NavLink>}
      </nav>

      <div className="navbar-actions">
        <span className="navbar-user">{user.nameUser}</span>
        <button type="button" className="logout-btn" onClick={onLogout}>
          Sair
        </button>
        <button type="button" className="bell" aria-label="Notificações">
          🔔
        </button>
      </div>
    </header>
  );
}

export default Navbar;