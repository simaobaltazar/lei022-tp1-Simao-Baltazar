const API_URL = import.meta.env.VITE_API_URL;
const SESSION_KEY = "mysubs-session";

export function getSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY));
  } catch {
    return null;
  }
}

export function saveSession(session) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function request(path, options = {}) {
  const session = getSession();
  const headers = { "Content-Type": "application/json" };
  if (session) {
    headers.Authorization = `Bearer ${session.token}`;
  }

  let response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      method: options.method || "GET",
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
      signal: options.signal,
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new ApiError(
      0,
      "Não foi possível contactar a API. Verifique se está a correr.",
    );
  }

  if (response.status === 401 && session) {
    clearSession();
    window.location.href = "/login";
  }

  if (!response.ok) {
    let detail = `O pedido falhou com o código ${response.status}.`;
    try {
      const body = await response.json();
      if (body.detail) detail = body.detail;
    } catch {}
    if (response.status === 403) {
      detail = "Acesso recusado: não tem permissão para esta ação.";
    }
    throw new ApiError(response.status, detail);
  }

  if (response.status === 204) {
    return null;
  }
  return response.json();
}

// ---------- Autenticação ----------
export function login(data) {
  return request("/api/auth/login", { method: "POST", body: data });
}

export function register(data) {
  return request("/api/auth/register", { method: "POST", body: data });
}

// ---------- Users ----------
export function listUsers(signal) {
  return request("/api/users", { signal });
}

export function getUser(id, signal) {
  return request(`/api/users/${id}`, { signal });
}

export function updateUser(id, data) {
  return request(`/api/users/${id}`, { method: "PUT", body: data });
}

export function deleteUser(id) {
  return request(`/api/users/${id}`, { method: "DELETE" });
}

// ---------- Subs----------
export function listServices(name, signal) {
  const query = name ? `?name=${encodeURIComponent(name)}` : "";
  return request(`/api/serviceManager${query}`, { signal });
}

export function createService(data) {
  return request("/api/serviceManager", { method: "POST", body: data });
}

export function updateService(id, data) {
  return request(`/api/serviceManager/${id}`, { method: "PUT", body: data });
}

export function deleteService(id) {
  return request(`/api/serviceManager/${id}`, { method: "DELETE" });
}