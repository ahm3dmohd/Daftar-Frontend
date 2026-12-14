import api from "./api";

// search is optional, e.g. getProducts("milk")
export async function getProducts(search) {
  const { data } = await api.get("/products", { params: { search } });
  return data;
}

export async function getProduct(id) {
  const { data } = await api.get(`/products/${id}`);
  return data;
}

export async function createProduct(product) {
  const { data } = await api.post("/products", product);
  return data;
}

export async function updateProduct(id, product) {
  const { data } = await api.patch(`/products/${id}`, product);
  return data;
}

// the backend archives the product, it does not delete it
export async function archiveProduct(id) {
  const { data } = await api.delete(`/products/${id}`);
  return data;
}

// body: { quantity, reason }
export async function receiveStock(id, stock) {
  const { data } = await api.post(`/products/${id}/receive`, stock);
  return data;
}

// body: { quantity_delta, reason }, use a negative number to remove stock
export async function adjustStock(id, stock) {
  const { data } = await api.post(`/products/${id}/adjust`, stock);
  return data;
}
