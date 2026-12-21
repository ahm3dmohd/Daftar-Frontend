import { Navigate } from "react-router";

export default function ProtectedPage({
  loggedIn,
  account,
  accountError,
  allowed,
  Page,
  permissions,
  selectedCompanyId,
  needsCompany = true,
  onCompanySelected,
  onCompanyUpdated,
}) {
  if (!loggedIn) return <Navigate to="/sign-in" replace />;
  if (accountError) return <p role="alert">{accountError}</p>;
  if (!account) return <p>Loading account...</p>;
  if (!allowed) return <Navigate to="/dashboard" replace />;
  const { user, company } = account;

  if (needsCompany) {
    if (
      user.is_superuser &&
      (!company || selectedCompanyId !== company._id)
    ) {
      return <Navigate to="/companies" replace />;
    }

    if (!company || company.status !== "active") {
      if (user.is_superuser) {
        return <Navigate to="/companies" replace />;
      }

      return <p>Your company is not active.</p>;
    }
  }

  const companyKey = needsCompany ? company._id : "platform";

  return (
    <Page
      key={user._id + ":" + companyKey}
      user={user}
      company={company}
      account={account}
      permissions={permissions}
      onCompanySelected={onCompanySelected}
      onCompanyUpdated={onCompanyUpdated}
    />
  );
}