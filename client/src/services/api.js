const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3000"
).replace(/\/$/, "");

let accessToken = null;

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function setAccessToken(token) {
  accessToken = token;
}

export async function apiRequest(path, { method = "GET", body, auth = true } = {}) {
  const headers = new Headers();
  if (body !== undefined) headers.set("Content-Type", "application/json");
  if (auth && accessToken) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    credentials: "include",
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const payload =
    response.status === 204 ? null : await response.json();

  if (!response.ok) {
    throw new ApiError(
      payload?.message || `Permintaan gagal (${response.status}).`,
      response.status,
    );
  }

  return payload;
}

function normalizeUser(user) {
  if (!user || !["admin", "employee"].includes(user.role)) {
    throw new Error("Respons sesi dari server tidak valid.");
  }

  return {
    ...user,
    role: user.role === "employee" ? "karyawan" : user.role,
    userName: user.name || user.email,
  };
}

function saveSession(session) {
  if (!session?.accessToken || !session.user) {
    throw new Error("Respons sesi dari server tidak valid.");
  }

  setAccessToken(session.accessToken);
  return normalizeUser(session.user);
}

export const authApi = {
  async login(email, password) {
    let session;
    try {
      session = await apiRequest("/api/auth/login", {
        method: "POST",
        auth: false,
        body: { email, password },
      });
    } catch (error) {
      if (!(error instanceof ApiError) || error.status !== 401) throw error;

      session = await apiRequest("/api/auth/login-admin", {
        method: "POST",
        auth: false,
        body: { email, password },
      });
    }

    return saveSession(session);
  },

  async refresh() {
    const session = await apiRequest("/api/auth/refresh", {
      method: "POST",
      auth: false,
    });
    return saveSession(session);
  },

  async logout() {
    try {
      await apiRequest("/api/auth/logout", { method: "POST", auth: false });
    } finally {
      setAccessToken(null);
    }
  },
};

export const inventoryApi = {
  async getProducts() {
    return apiRequest("/api/inventory/products");
  },
  async getItems() {
    return apiRequest("/api/inventory/items");
  },
  async getExpiryReport() {
    return apiRequest("/api/inventory/expiry");
  },
  async getMovements(params = {}) {
    const query = new URLSearchParams(params);
    return apiRequest(`/api/inventory/movements?${query}`);
  },
  async createProduct(body) {
    return apiRequest("/api/inventory/products", { method: "POST", body });
  },
  async updateProduct(productId, body) {
    return apiRequest(`/api/inventory/products/${productId}`, {
      method: "PATCH",
      body,
    });
  },
  async restock(inventoryItemId, body) {
    return apiRequest(`/api/inventory/items/${inventoryItemId}/restocks`, {
      method: "POST",
      body,
    });
  },
  async discardBatch(batchId, body) {
    return apiRequest(`/api/inventory/batches/${batchId}/waste`, {
      method: "POST",
      body,
    });
  },
};

export const transactionApi = {
  async create(body) {
    return apiRequest("/api/transactions", { method: "POST", body });
  },
};