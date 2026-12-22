import { useEffect, useState } from "react";
import { getProducts, createProduct, updateProduct, archiveProduct, receiveStock, adjustStock } from "../services/productService";
import { getCategories } from "../services/categoryService";
import ProductForm from "../components/ProductForm";
import StockForm from "../components/StockForm";

function ProductsPage({ permissions, company }) {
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
    if (!permissions.canManageCatalog) return;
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
    if (stock.kind === "receive" && !permissions.canReceiveStock) return;
    if (stock.kind === "adjust" && !permissions.canManageCatalog) return;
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
    if (!permissions.canManageCatalog) return;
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

      {permissions.canManageCatalog && (
        editing ? (
          <ProductForm
            key={editing === "new" ? "new" : editing._id}
            product={editing === "new" ? null : editing}
            categories={categories}
            onSave={handleSave}
            onCancel={() => setEditing(null)}
          />
        ) : (
          <button onClick={() => setEditing("new")}>Add product</button>
        )
      )}

      {stock &&
        (stock.kind === "receive"
          ? permissions.canReceiveStock
          : permissions.canManageCatalog) && (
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
              {showCost && <th>Cost ({company.currency})</th>}
              <th>Price ({company.currency})</th>
              <th>Tax %</th>
              <th>Quantity</th>
              {(permissions.canManageCatalog || permissions.canReceiveStock) && (
                <th>Actions</th>
              )}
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
                {(permissions.canManageCatalog || permissions.canReceiveStock) && (
                  <td>
                    {permissions.canManageCatalog && (
                      <button onClick={() => setEditing(product)}>Edit</button>
                    )}

                    {permissions.canReceiveStock && (
                      <button onClick={() => setStock({ product, kind: "receive" })}>
                        Receive
                      </button>
                    )}

                    {permissions.canManageCatalog && (
                      <>
                        <button onClick={() => setStock({ product, kind: "adjust" })}>
                          Adjust
                        </button>
                        <button onClick={() => handleArchive(product._id)}>
                          Archive
                        </button>
                      </>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}

export default ProductsPage;
