import { useEffect, useState } from "react";
import { getStockMovements } from "../services/stockMovementService";

function StockMovementsPage() {
  const [movements, setMovements] = useState([]);
  const [error, setError] = useState("");

  // load the history once when the page opens
  useEffect(() => {
    getStockMovements()
      .then((data) => setMovements(data))
      .catch((err) => setError(err?.response?.data?.message || "Unable to load stock movements."));
  }, []);

  return (
    <main>
      <h1>Stock movements</h1>

      {error && <p>{error}</p>}

      {movements.length === 0 ? (
        <p>No stock movements yet.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Product</th>
              <th>Type</th>
              <th>Change</th>
              <th>Reason</th>
              <th>By</th>
            </tr>
          </thead>
          <tbody>
            {movements.map((movement) => (
              <tr key={movement._id}>
                <td>{new Date(movement.createdAt).toLocaleString()}</td>
                <td>{movement.product_id?.name}</td>
                <td>{movement.kind}</td>
                {/* show a + for stock that was added */}
                <td>{movement.quantity_delta > 0 ? `+${movement.quantity_delta}` : movement.quantity_delta}</td>
                <td>{movement.reason}</td>
                <td>{movement.performed_by?.username}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}

export default StockMovementsPage;
