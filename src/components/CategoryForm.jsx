import { useState } from "react";

function CategoryForm({ category, onSave, onCancel }) {
  // when category is null we are adding a new one
  const [formData, setFormData] = useState({
    name: category?.name || "",
    code: category?.code || "",
  });

  function handleChange(event) {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  }

  function handleSubmit(event) {
    event.preventDefault();
    onSave(formData);
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>{category ? "Edit category" : "Add category"}</h2>

      <label>
        Name
        <input name="name" value={formData.name} onChange={handleChange} required />
      </label>

      <label>
        Code
        <input name="code" value={formData.code} onChange={handleChange} required />
      </label>

      <button type="submit">Save</button>
      <button type="button" onClick={onCancel}>Cancel</button>
    </form>
  );
}

export default CategoryForm;
