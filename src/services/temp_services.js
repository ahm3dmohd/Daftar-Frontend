import api from "./api";

// Temporary user/company calls until the shared services provide these functions.
export async function getCurrentUser(options) {
  const { data } = await api.get("/auth/me", options);
  return data;
}

export async function selectPosCompany(id, options = {}) {
  const token = localStorage.getItem("token");
  const { data } = await api.post(`/companies/${id}/select`, {}, options);

  if (options.signal && options.signal.aborted) {
    throw new Error("Company selection was cancelled.");
  }
  if (localStorage.getItem("token") !== token) {
    throw new Error("Your session changed. Please sign in again.");
  }

  localStorage.setItem("token", data.accessToken);
  return data.company;
}

