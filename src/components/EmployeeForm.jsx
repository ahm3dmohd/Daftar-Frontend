import { useState } from "react";

function EmployeeForm({ employee, roles, onSave, onCancel }) {
  const [formData, setFormData] = useState({
    first_name: employee?.first_name || "",
    last_name: employee?.last_name || "",
    username: employee?.username || "",
    email: employee?.email || "",
    password: "",
    role: employee?.role?._id || "",
    pos_enabled: employee?.pos_enabled || false,
  });

  function handleChange(event) {
    const value = event.target.type === "checkbox" ? event.target.checked : event.target.value;
    setFormData({ ...formData, [event.target.name]: value });
  }

  function handleSubmit(event) {
    event.preventDefault();
    onSave(formData);
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>{employee ? "Edit employee" : "Add employee"}</h2>
      <div>
        <label htmlFor="first_name">First Name:</label>
        <input type="text" id="first_name" name="first_name" value={formData.first_name} onChange={handleChange} required />
      </div>
      <div>
        <label htmlFor="last_name">Last Name:</label>
        <input type="text" id="last_name" name="last_name" value={formData.last_name} onChange={handleChange} required />
      </div>
      <div>
        <label htmlFor="username">Username:</label>
        <input type="text" id="username" name="username" value={formData.username} onChange={handleChange} required />
      </div>
      <div>
        <label htmlFor="email">Email:</label>
        <input type="email" id="email" name="email" value={formData.email} onChange={handleChange} required />
      </div>
      {!employee && (
        <div>
          <label htmlFor="password">Password:</label>
          <input type="password" id="password" name="password" value={formData.password} onChange={handleChange} minLength={6} required />
        </div>
      )}
      <div>
        <label htmlFor="role">Role:</label>
        <select id="role" name="role" value={formData.role} onChange={handleChange} required>
          <option value="">Choose a role</option>
          {roles.map((role) => (
            <option key={role._id} value={role._id}>{role.name}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="pos_enabled">Can use POS:</label>
        <input type="checkbox" id="pos_enabled" name="pos_enabled" checked={formData.pos_enabled} onChange={handleChange} />
      </div>
      <div>
        <button type="submit">Save</button>
        <button type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

export default EmployeeForm;