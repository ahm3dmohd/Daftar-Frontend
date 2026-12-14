import api from "./api";

// newest first, product and user names come filled in
export async function getStockMovements() {
  const { data } = await api.get("/stock-movements");
  return data;
}
