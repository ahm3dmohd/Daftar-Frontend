import api from "./api";

export async function getEmployees() {
  const response = await api.get("/employees");
  return response.data;
}

export async function createEmployee(formData) {
  const response = await api.post("/employees", formData);
  return response.data;
}

export async function updateEmployee(id, formData) {
  const response = await api.patch(`/employees/${id}`, formData);
  return response.data;
}

export async function updateEmployeeStatus(id, is_active) {
  const response = await api.patch(`/employees/${id}/status`, { is_active });
  return response.data;
}

export async function getRoles() {
  const response = await api.get("/roles");
  return response.data;
}