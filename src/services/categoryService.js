import api from "./api";

export async function getCategories() {
  const { data } = await api.get("/categories");
  return data;
}

export async function createCategory(category) {
  const { data } = await api.post("/categories", category);
  return data;
}

export async function updateCategory(id, category) {
  const { data } = await api.patch(`/categories/${id}`, category);
  return data;
}

// the backend archives the category, it does not delete it
export async function archiveCategory(id) {
  const { data } = await api.delete(`/categories/${id}`);
  return data;
}
