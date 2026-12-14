import { useEffect, useState } from "react";
import { getInventoryDashboard } from "../services/dashboardService";

function InventoryDashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState("");

  // load the totals once when the page opens
  useEffect(() => {
    getInventoryDashboard()
      .then((data) => setDashboard(data))
      .catch((err) => setError(err?.response?.data?.message || "Unable to load the inventory dashboard."));
  }, []);

  if (error) return <p>{error}</p>;
  if (!dashboard) return <p>Loading...</p>;

  return (
    <main>
      <h1>Inventory dashboard</h1>

      <p>Products: {dashboard.total_products}</p>
      <p>Units in stock: {dashboard.total_units}</p>
      <p>Stock value (SAR): {dashboard.stock_value.toFixed(2)}</p>

      <h2>Low stock</h2>
      {dashboard.low_stock.length === 0 ? (
        <p>No products are low on stock.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>SKU</th>
              <th>Quantity</th>
              <th>Reorder level</th>
            </tr>
          </thead>
          <tbody>
            {dashboard.low_stock.map((product) => (
              <tr key={product._id}>
                <td>{product.name}</td>
                <td>{product.sku}</td>
                <td>{product.quantity}</td>
                <td>{product.reorder_level}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}

export default InventoryDashboardPage;
