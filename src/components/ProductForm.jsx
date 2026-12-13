import { useState } from "react";

function ProductForm({ product, categories, onSave, onCancel }) {
  // when product is null we are adding a new one
  const [formData, setFormData] = useState({
    name: product?.name || "",
    sku: product?.sku || "",
    category_id: product?.category_id?._id || "",
    cost: product?.cost ?? "",
    price: product?.price ?? "",
    tax_rate: product?.tax_rate ?? 15,
    reorder_level: product?.reorder_level ?? 5,
  });

  function handleChange(event) {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  }

  function handleSubmit(event) {
    event.preventDefault();
    // inputs give strings, the backend wants numbers
    onSave({
      ...formData,
      cost: Number(formData.cost),
      price: Number(formData.price),
      tax_rate: Number(formData.tax_rate),
      reorder_level: Number(formData.reorder_level),
    });
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>{product ? "Edit product" : "Add product"}</h2>

      <label>
        Name
        <input name="name" value={formData.name} onChange={handleChange} required />
      </label>

      <label>
        SKU
        <input name="sku" value={formData.sku} onChange={handleChange} required />
      </label>

      <label>
        Category
        <select name="category_id" value={formData.category_id} onChange={handleChange} required disabled={!!product}>
          <option value="">Choose a category</option>
          {categories.map((category) => (
            <option key={category._id} value={category._id}>
              {category.name}
            </option>
          ))}
        </select>
      </label>

      <label>
        Cost (SAR)
        <input name="cost" type="number" min="0" step="0.01" value={formData.cost} onChange={handleChange} required />
      </label>

      <label>
        Price (SAR)
        <input name="price" type="number" min="0" step="0.01" value={formData.price} onChange={handleChange} required />
      </label>

      <label>
        Tax %
        <input name="tax_rate" type="number" min="0" max="100" value={formData.tax_rate} onChange={handleChange} />
      </label>

      <label>
        Reorder level
        <input name="reorder_level" type="number" min="0" step="1" value={formData.reorder_level} onChange={handleChange} />
      </label>

      <button type="submit">Save</button>
      <button type="button" onClick={onCancel}>Cancel</button>
    </form>
  );
}

export default ProductForm;
