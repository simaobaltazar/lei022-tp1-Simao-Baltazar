import { NavLink } from "react-router-dom";

function Navbar({ users, currentUser, onSelectUser }) {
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
      </nav>

      <div className="navbar-actions">
        {users.length > 0 && (
          <>
            <label htmlFor="current-user" className="sr-only">
              Utilizador atual
            </label>
            <select
              id="current-user"
              className="user-select"
              value={currentUser ? currentUser.id : ""}
              onChange={(event) => onSelectUser(Number(event.target.value))}
            >
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.nameUser}
                </option>
              ))}
            </select>
          </>
        )}
        <NavLink to="/users/new" className="new-user-link">
          + Utilizador
        </NavLink>
        <button type="button" className="bell" aria-label="Notificações">
          🔔
        </button>
      </div>
    </header>
  );
}

export default Navbar;
