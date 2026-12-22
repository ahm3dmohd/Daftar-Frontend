import { useEffect, useState } from "react";
import { getCompanySettings, updateCompanySettings } from "../services/companyService";

function SettingsPage({ onCompanyUpdated }) {
  const [companyName, setCompanyName] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    address: "",
    currency: "BHD",
    receipt_footer: "",
    logo: "",
  });

  useEffect(() => {
    getCompanySettings()
      .then((company) => {
        setCompanyName(company.name);
        setFormData({
          address: company.address,
          currency: company.currency,
          receipt_footer: company.receipt_footer,
          logo: company.logo || "",
        });
      })
      .catch((err) => setError(err?.response?.data?.message || "Unable to load settings."));
  }, []);

  function handleChange(event) {
    setError("");
    setMessage("");
    setFormData({ ...formData, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      setSubmitting(true);
      const updated = await updateCompanySettings(formData);
      onCompanyUpdated(updated);
      setMessage("Settings saved.");
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to save settings.");
    }
    setSubmitting(false);
  }

  return (
    <main>
      <h1>Company Settings</h1>
      {companyName && <h2>{companyName}</h2>}
      {error && <p className="error">{error}</p>}
      {message && <p>{message}</p>}
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="address">Address:</label>
          <input type="text" id="address" name="address" value={formData.address} onChange={handleChange} required />
        </div>
        <div>
          <label htmlFor="currency">Currency:</label>
          <select id="currency" name="currency" value={formData.currency} onChange={handleChange} required>
            <option value="BHD">Bahraini Dinar (BHD)</option>
            <option value="SAR">Saudi Riyal (SAR)</option>
            <option value="AED">UAE Dirham (AED)</option>
            <option value="KWD">Kuwaiti Dinar (KWD)</option>
            <option value="OMR">Omani Rial (OMR)</option>
            <option value="QAR">Qatari Riyal (QAR)</option>
          </select>
        </div>
        <div>
          <label htmlFor="receipt_footer">Receipt Footer:</label>
          <input type="text" id="receipt_footer" name="receipt_footer" value={formData.receipt_footer} onChange={handleChange} required />
        </div>
        <div>
          <label htmlFor="logo">Logo URL (optional):</label>
          <input type="text" id="logo" name="logo" value={formData.logo} onChange={handleChange} />
        </div>
        <div>
          <button type="submit" disabled={submitting}>{submitting ? "Saving..." : "Save"}</button>
        </div>
      </form>
    </main>
  );
}

export default SettingsPage;