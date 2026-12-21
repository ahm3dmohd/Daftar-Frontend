import { useEffect, useState } from "react";
import { getEmployees, createEmployee, updateEmployee, updateEmployeeStatus, getRoles } from "../services/employeeService";
import EmployeeForm from "../components/EmployeeForm";


function EmployeesPage({ permissions }) {
  const [employees, setEmployees] = useState([]);
  const [roles, setRoles] = useState([]);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null);

  const isAdmin = permissions.canEditEmployees;

  async function loadEmployees() {
    try {
      const data = await getEmployees();
      setEmployees(data);
      setError("");
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to load employees.");
    }
  }

  useEffect(() => {
    getEmployees()
      .then((data) => setEmployees(data))
      .catch((err) => setError(err?.response?.data?.message || "Unable to load employees."));

    getRoles()
      .then((data) => setRoles(data))
      .catch(() => setError("Unable to load roles."));
  }, []);

  async function handleSave(formData) {
    if (!permissions.canEditEmployees) return;
    try {
      if (editing === "new") {
        await createEmployee(formData);
      } else {
        await updateEmployee(editing._id, formData);
      }
      setEditing(null);
      loadEmployees();
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to save employee.");
    }
  }

  async function handleStatus(id, is_active) {
    try {
      await updateEmployeeStatus(id, is_active);
      loadEmployees();
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to update status.");
    }
  }

  return (
    <main>
      <h1>Employees</h1>

      {error && <p>{error}</p>}

      {isAdmin && (
        editing ? (
          <EmployeeForm
            key={editing === "new" ? "new" : editing._id}
            employee={editing === "new" ? null : editing}
            roles={roles}
            onSave={handleSave}
            onCancel={() => setEditing(null)}
          />
        ) : (
          <button onClick={() => setEditing("new")}>Add employee</button>
        )
      )}

      {employees.length === 0 ? (
        <p>No employees found.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Username</th>
              <th>Email</th>
              <th>Role</th>
              <th>POS</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((employee) => (
              <tr key={employee._id}>
                <td>{employee.first_name} {employee.last_name}</td>
                <td>{employee.username}</td>
                <td>{employee.email}</td>
                <td>{employee.role?.name}</td>
                <td>{employee.pos_enabled ? "Yes" : "No"}</td>
                <td>{employee.is_active ? "Active" : "Inactive"}</td>
                <td>
                  {isAdmin && (
                    <button onClick={() => setEditing(employee)}>Edit</button>
                  )}
                  {employee.is_active ? (
                    <button onClick={() => handleStatus(employee._id, false)}>Deactivate</button>
                  ) : (
                    <button onClick={() => handleStatus(employee._id, true)}>Activate</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}

export default EmployeesPage;