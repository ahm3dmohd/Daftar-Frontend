import { useState } from "react";
import { useNavigate } from "react-router";
import { signUp } from "../services/authService";

function Signup() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    company_code: "",
    owner_name: "",
    owner_email: "",
    address: "",
    currency: "BHD",
    receipt_footer: "",
    logo: "",
  });

  function handleChange(event) {
    setError("");
    setFormData({ ...formData, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      setSubmitting(true);
      await signUp(formData);
      setMessage("Your company was registered. Please wait for the admin to approve it.");
    } catch (err) {
      setError(err?.response?.data?.message || "Unable to register company.");
      setSubmitting(false);
    }
  }

  if (message) {
    return (
      <main>
        <h1>Register Company</h1>
        <p>{message}</p>
        <button onClick={() => navigate("/")}>Back to Home</button>
      </main>
    );
  }

  return (
    <main>
      <h1>Register Company</h1>
      <p className="error">{error}</p>
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="name">Company Name:</label>
          <input type="text" id="name" name="name" value={formData.name} onChange={handleChange} required />
        </div>
        <div>
          <label htmlFor="company_code">Company Code:</label>
          <input type="text" id="company_code" name="company_code" value={formData.company_code} onChange={handleChange} required />
        </div>
        <div>
          <label htmlFor="owner_name">Owner Name:</label>
          <input type="text" id="owner_name" name="owner_name" value={formData.owner_name} onChange={handleChange} required />
        </div>
        <div>
          <label htmlFor="owner_email">Owner Email:</label>
          <input type="email" id="owner_email" name="owner_email" value={formData.owner_email} onChange={handleChange} required />
        </div>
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
          </select>        </div>
        <div>
          <label htmlFor="receipt_footer">Receipt Footer:</label>
          <input type="text" id="receipt_footer" name="receipt_footer" value={formData.receipt_footer} onChange={handleChange} required />
        </div>
        <div>
          <label htmlFor="logo">Logo URL (optional):</label>
          <input type="text" id="logo" name="logo" value={formData.logo} onChange={handleChange} />
        </div>
        <div>
          <button type="submit" disabled={submitting}>{submitting ? "Registering..." : "Register"}</button>
          <button type="button" onClick={() => navigate("/")}>Cancel</button>
        </div>
      </form>
    </main>
  );
}
export default Signup;