const API_URL = import.meta.env.VITE_API_URL;

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function request(path, options = {}) {
  let response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      method: options.method || "GET",
      headers: { "Content-Type": "application/json" },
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

  if (!response.ok) {
    let detail = `O pedido falhou com o código ${response.status}.`;
    try {
      const body = await response.json();
      if (body.detail) detail = body.detail;
    } catch {}
    throw new ApiError(response.status, detail);
  }

  if (response.status === 204) {
    return null;
  }
  return response.json();
}

// ---------- Users ----------
export function listUsers(signal) {
  return request("/api/users", { signal });
}

export function getUser(id, signal) {
  return request(`/api/users/${id}`, { signal });
}

export function createUser(data) {
  return request("/api/users", { method: "POST", body: data });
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
