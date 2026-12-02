const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001/api";

async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json; charset=utf-8" },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(
      data.error || data.mensaje || `Error HTTP ${res.status}`,
    );
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const kfcApi = {
  getMenu: () => request("/menu"),

  buscarCliente: async (identificacion) => {
    const res = await fetch(
      `${API_URL}/clientes/${encodeURIComponent(identificacion.trim())}`,
    );
    const data = await res.json().catch(() => ({}));
    if (res.status === 404) return { encontrado: false };
    if (!res.ok) throw new Error(data.error || "Error al buscar cliente");
    return data;
  },

  registrarCliente: (payload) =>
    request("/clientes", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  crearPedido: (payload) =>
    request("/pedidos", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};
