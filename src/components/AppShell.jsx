import { useEffect, useState } from "react";
import { NavLink } from "react-router";
import { getCompanies } from "../services/companyService";

function AppShell({ user, company, canUsePos, onLogout, onSelectCompany, switchingCompany, error, children }) {
  const [companies, setCompanies] = useState([]);
  const [companiesLoading, setCompaniesLoading] = useState(true);
  const [companiesError, setCompaniesError] = useState("");
  const [reloadCount, setReloadCount] = useState(0);
  const [selectedCompanyId, setSelectedCompanyId] = useState(null);

  useEffect(() => {
    if (!user.is_superuser) return;
    const controller = new AbortController();
    async function loadCompanies() {
      try {
        const result = await getCompanies({ signal: controller.signal });
        if (!controller.signal.aborted) {
          setCompanies(result.filter((item) => item.status === "active"));
          setCompaniesError("");
        }
      } catch (loadError) {
        if (!controller.signal.aborted) {
          setCompaniesError(loadError.response?.data?.message || "Unable to load companies. Please retry.");
        }
      } finally {
        if (!controller.signal.aborted) setCompaniesLoading(false);
      }
    }
    loadCompanies();
    return () => controller.abort();
  }, [user._id, user.is_superuser, reloadCount]);

  function retryCompanies() {
    setCompaniesLoading(true);
    setCompaniesError("");
    setReloadCount(function (count) {
      return count + 1;
    });
  }

  const companyId = selectedCompanyId ?? company?._id ?? "";
  const companyPickerDisabled = companiesLoading || switchingCompany || Boolean(companiesError);

  function handleCompanySubmit(event) {
    event.preventDefault();
    if (companyId && companyId !== company?._id && !switchingCompany) onSelectCompany(companyId);
  }

  const roleName = user.is_superuser ? "Platform administrator" : user.role?.name || "No role assigned";

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <aside className="app-sidebar" aria-label="Application sidebar">
        <p className="app-brand">Daftar</p>
        <nav className="app-navigation" aria-label="Main navigation">
          <NavLink to="/dashboard">Dashboard</NavLink>
          {canUsePos && <NavLink to="/pos">Point of sale</NavLink>}
        </nav>
      </aside>
      <div className="app-workspace">
        <header className="app-header">
          <div>
            <strong>{company?.name || "No company selected"}</strong>
            <p>{roleName}</p>
          </div>
          <div className="app-user">
            <span>{[user.first_name, user.last_name].filter(Boolean).join(" ") || user.username}</span>
            <span>{user.username}</span>
            <button type="button" onClick={onLogout}>Sign out</button>
          </div>
        </header>
        {user.is_superuser && (
          <section className="workspace-picker" aria-labelledby="workspace-heading">
            <h2 id="workspace-heading">Company workspace</h2>
            <form className="workspace-controls" onSubmit={handleCompanySubmit}>
              <div className="field">
                <label htmlFor="workspace-company">Active company</label>
                <select
                  id="workspace-company"
                  value={companyId}
                  onChange={(event) => setSelectedCompanyId(event.target.value)}
                  disabled={companyPickerDisabled}
                  required
                >
                  <option value="">Select a company</option>
                  {companies.map((item) => <option key={item._id} value={item._id}>{item.name}</option>)}
                </select>
              </div>
              <button type="submit" disabled={companyPickerDisabled || !companyId || companyId === company?._id}>
                {switchingCompany ? "Switching..." : "Open company"}
              </button>
            </form>
            {companiesLoading && <p role="status">Loading companies...</p>}
            {companiesError && <div><p className="error-message" role="alert">{companiesError}</p><button type="button" onClick={retryCompanies}>Retry companies</button></div>}
            {!companiesLoading && !companiesError && companies.length === 0 && <p>No active companies are available.</p>}
          </section>
        )}
        <main id="main-content" className="app-content" tabIndex={-1}>
          {error && <p className="error-message" role="alert">{error}</p>}
          {children}
        </main>
      </div>
    </div>
  );
}

export default AppShell;
