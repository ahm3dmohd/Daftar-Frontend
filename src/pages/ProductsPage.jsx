import { useEffect, useState } from "react";
import { getProducts, createProduct, updateProduct, archiveProduct, receiveStock, adjustStock } from "../services/productService";
import { getCategories } from "../services/categoryService";
import ProductForm from "../components/ProductForm";
import StockForm from "../components/StockForm";

function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [categories, setCategories] = useState([]);
  // null = no form, "new" = add form, a product = edit form
  const [editing, setEditing] = useState(null);
  // null = no stock form, otherwise { product, kind: "receive" or "adjust" }
  const [stock, setStock] = useState(null);

  async function loadProducts(text) {
    try {
      const data = await getProducts(text);
      setProducts(data);
      setError("");
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to load products.");
    }
  }

  // load products and categories once when the page opens
  useEffect(() => {
    getProducts()
      .then((data) => setProducts(data))
      .catch(() => setError("Unable to load products."));

    getCategories()
      .then((data) => setCategories(data))
      .catch(() => setError("Unable to load categories."));
  }, []);

  function handleSearch(event) {
    event.preventDefault();
    loadProducts(search);
  }

  async function handleSave(formData) {
    try {
      if (editing === "new") {
        await createProduct(formData);
      } else {
        await updateProduct(editing._id, formData);
      }
      setEditing(null);
      loadProducts(search);
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to save product.");
    }
  }

  async function handleStockSave(formData) {
    try {
      if (stock.kind === "receive") {
        await receiveStock(stock.product._id, formData);
      } else {
        await adjustStock(stock.product._id, formData);
      }
      setStock(null);
      loadProducts(search);
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to save stock.");
    }
  }

  async function handleArchive(id) {
    try {
      await archiveProduct(id);
      loadProducts(search);
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to archive product.");
    }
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

      {editing ? (
        <ProductForm
          // key resets the form when we switch to another product
          key={editing === "new" ? "new" : editing._id}
          product={editing === "new" ? null : editing}
          categories={categories}
          onSave={handleSave}
          onCancel={() => setEditing(null)}
        />
      ) : (
        <button onClick={() => setEditing("new")}>Add product</button>
      )}

      {stock && (
        <StockForm
          key={stock.product._id + stock.kind}
          product={stock.product}
          kind={stock.kind}
          onSave={handleStockSave}
          onCancel={() => setStock(null)}
        />
      )}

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
              <th></th>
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
                <td>
                  <button onClick={() => setEditing(product)}>Edit</button>
                  <button onClick={() => setStock({ product, kind: "receive" })}>Receive</button>
                  <button onClick={() => setStock({ product, kind: "adjust" })}>Adjust</button>
                  <button onClick={() => handleArchive(product._id)}>Archive</button>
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
