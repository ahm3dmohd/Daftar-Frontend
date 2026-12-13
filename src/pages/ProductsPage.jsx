import { useEffect, useState } from "react";
import { getProducts } from "../services/productService";

function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  async function loadProducts(text) {
    try {
      const data = await getProducts(text);
      setProducts(data);
      setError("");
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to load products.");
    }
  }

  // load all products once when the page opens
  useEffect(() => {
    getProducts()
      .then((data) => setProducts(data))
      .catch(() => setError("Unable to load products."));
  }, []);

  function handleSearch(event) {
    event.preventDefault();
    loadProducts(search);
  }

  // cashiers do not get the cost field from the backend
  const showCost = products.length > 0 && products[0].cost !== undefined;

  return (
    <main>
      <h1>Products</h1>

      <form onSubmit={handleSearch}>
        <input
          type="text"
          placeholder="Search by name"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <button type="submit">Search</button>
      </form>

      {error && <p>{error}</p>}

      {products.length === 0 ? (
        <p>No products found.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>SKU</th>
              <th>Category</th>
              {showCost && <th>Cost (SAR)</th>}
              <th>Price (SAR)</th>
              <th>Tax %</th>
              <th>Quantity</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product._id}>
                <td>{product.name}</td>
                <td>{product.sku}</td>
                <td>{product.category_id?.name}</td>
                {showCost && <td>{product.cost.toFixed(2)}</td>}
                <td>{product.price.toFixed(2)}</td>
                <td>{product.tax_rate}</td>
                <td>
                  {product.quantity}
                  {product.quantity <= product.reorder_level && " (low)"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}

export default ProductsPage;
