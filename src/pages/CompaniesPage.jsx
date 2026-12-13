import { useEffect, useState } from "react";
import { getCompanies, updateCompanyStatus, archiveCompany, selectCompany } from "../services/companyService";

function CompaniesPage() {
  const [companies, setCompanies] = useState([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    getCompanies()
      .then((data) => setCompanies(data))
      .catch(() => setError("Unable to load companies."));
  }, []);

  async function handleStatus(id, status) {
    try {
      const updated = await updateCompanyStatus(id, status);
      setCompanies(companies.map((company) => (company._id === id ? updated : company)));
      setError("");
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to update status.");
    }
  }

  async function handleArchive(id) {
    try {
      await archiveCompany(id);
      setCompanies(companies.map((company) => (company._id === id ? { ...company, status: "archived" } : company)));
      setError("");
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to archive company.");
    }
  }

  async function handleSelect(id) {
    try {
      const company = await selectCompany(id);
      setMessage(`You are now working in ${company.name}.`);
      setError("");
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to select company.");
    }
  }

  return (
    <main>
      <h1>Companies</h1>

      {error && <p>{error}</p>}
      {message && <p>{message}</p>}

      {companies.length === 0 ? (
        <p>No companies found.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Code</th>
              <th>Owner</th>
              <th>Email</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {companies.map((company) => (
              <tr key={company._id}>
                <td>{company.name}</td>
                <td>{company.company_code}</td>
                <td>{company.owner_name}</td>
                <td>{company.owner_email}</td>
                <td>{company.status}</td>
                <td>
                  {company.status !== "active" && (
                    <button onClick={() => handleStatus(company._id, "active")}>Activate</button>
                  )}
                  {company.status === "active" && (
                    <button onClick={() => handleStatus(company._id, "suspended")}>Suspend</button>
                  )}
                  {company.status !== "archived" && (
                    <button onClick={() => handleArchive(company._id)}>Archive</button>
                  )}
                  {company.status === "active" && (
                    <button onClick={() => handleSelect(company._id)}>Select</button>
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

export default CompaniesPage;