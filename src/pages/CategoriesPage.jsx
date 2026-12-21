import { useEffect, useState } from "react";
import { getCategories, createCategory, updateCategory, archiveCategory } from "../services/categoryService";
import CategoryForm from "../components/CategoryForm";

function CategoriesPage({ permissions }) {
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");
  // null = no form, "new" = add form, a category = edit form
  const [editing, setEditing] = useState(null);

  async function loadCategories() {
    try {
      const data = await getCategories();
      setCategories(data);
      setError("");
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to load categories.");
    }
  }

  // load categories once when the page opens
  useEffect(() => {
    getCategories()
      .then((data) => setCategories(data))
      .catch(() => setError("Unable to load categories."));
  }, []);

  async function handleSave(formData) {
    if (!permissions.canManageCatalog) return;
    try {
      if (editing === "new") {
        await createCategory(formData);
      } else {
        await updateCategory(editing._id, formData);
      }
      setEditing(null);
      loadCategories();
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to save category.");
    }
  }

  async function handleArchive(id) {
    if (!permissions.canManageCatalog) return;
    try {
      await archiveCategory(id);
      loadCategories();
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to archive category.");
    }
  }

  return (
    <main>
      <h1>Categories</h1>

      {error && <p>{error}</p>}

      {permissions.canManageCatalog && (
        editing ? (
          <CategoryForm
            key={editing === "new" ? "new" : editing._id}
            category={editing === "new" ? null : editing}
            onSave={handleSave}
            onCancel={() => setEditing(null)}
          />
        ) : (
          <button onClick={() => setEditing("new")}>Add category</button>
        )
      )}

      {categories.length === 0 ? (
        <p>No categories found.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Code</th>
              {permissions.canManageCatalog && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {categories.map((category) => (
              <tr key={category._id}>
                <td>{category.name}</td>
                <td>{category.code}</td>
                {permissions.canManageCatalog && (
                  <td>
                    <button onClick={() => setEditing(category)}>Edit</button>
                    <button onClick={() => handleArchive(category._id)}>Archive</button>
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

export default CategoriesPage;
