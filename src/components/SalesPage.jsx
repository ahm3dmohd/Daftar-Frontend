import { useEffect, useState } from "react";
import { Navigate } from "react-router";
import { selectPosCompany } from "../services/temp_services";

export default function SalesPage({ account, allowed, Page }) {
  const [selectedCompanyId, setSelectedCompanyId] = useState("");

  useEffect(function () {
    if (!account || !allowed || !account.user.is_superuser || !account.company || account.company.status !== "active") return;
    const controller = new AbortController();
    selectPosCompany(account.company._id, { signal: controller.signal }).then((company) => {
      if (!controller.signal.aborted) setSelectedCompanyId(company._id);
    });
    return function () { controller.abort(); };
  }, [account, allowed]);

  if (!account) return <p>Loading account...</p>;
  if (!allowed) return <Navigate to="/dashboard" replace />;

  const { user, company } = account;
  if (!company) return <p>Select a company before using POS or orders.</p>;
  if (company.status !== "active") return <p>Your company is not active.</p>;
  if (user.is_superuser && selectedCompanyId !== company._id) return <p>Opening company...</p>;

  return <Page key={user._id + ":" + company._id} user={user} company={company} />;
}
