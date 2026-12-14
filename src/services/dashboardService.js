import api from "./api";

// { total_products, total_units, stock_value, low_stock }
export async function getInventoryDashboard() {
  const { data } = await api.get("/dashboard/inventory");
  return data;
}
