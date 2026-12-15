// Thin fetch wrapper around the CarePoint backend API.

const API_BASE = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000"
).replace(/\/$/, "");

function extractError(payload, statusCode) {
  const detail = payload?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    return detail
      .map((item) => {
        const field = Array.isArray(item.loc) ? item.loc.slice(1).join(".") : "field";
        return `${field}: ${item.msg}`;
      })
      .join("; ");
  }
  return `Request failed (HTTP ${statusCode})`;
}

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      headers: { "Content-Type": "application/json", ...(options.headers || {}) },
      ...options,
    });
  } catch {
    throw new Error(
      "Cannot reach the server. Please check your connection and try again.",
    );
  }

  if (response.status === 204) return null;

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    // non-JSON response (e.g. empty body)
  }

  if (!response.ok) {
    throw new Error(extractError(payload, response.status));
  }
  return payload;
}

export function getMetadata() {
  return request("/api/v1/metadata");
}

export function getStats() {
  return request("/api/v1/stats");
}

export function listPatients(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, value);
    }
  });
  const query = params.toString();
  return request(`/api/v1/patients${query ? `?${query}` : ""}`);
}

export function createPatient(data) {
  return request("/api/v1/patients", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updatePatient(id, data) {
  return request(`/api/v1/patients/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export function deletePatient(id) {
  return request(`/api/v1/patients/${id}`, { method: "DELETE" });
}

export function dischargePatient(id) {
  return request(`/api/v1/patients/${id}/discharge`, { method: "PATCH" });
}

export { API_BASE };
