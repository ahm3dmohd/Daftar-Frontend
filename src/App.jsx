import { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router";
import { logout, getCurrentUser } from "./services/authService";
import getPermissions from "./utils/permissions";
import ProtectedPage from "./components/ProtectedPage";
import Navbar from "./components/Navbar";
import Homepage from "./pages/Homepage";
import SignupPage from "./pages/SignupPage";
import SignInPage from "./pages/SigninPage";
import Dashboard from "./pages/Dashboard";
import PosPage from "./pages/PosPage";
import OrdersPage from "./pages/OrdersPage";
import ProductsPage from "./pages/ProductsPage";
import CategoriesPage from "./pages/CategoriesPage";
import StockMovementsPage from "./pages/StockMovementsPage";
import InventoryDashboardPage from "./pages/InventoryDashboardPage";
import CompaniesPage from "./pages/CompaniesPage";
import SettingsPage from "./pages/SettingsPage";
import EmployeesPage from "./pages/EmployeesPage";

function getUserFromToken() {
  const token = localStorage.getItem("token");

  if (!token) return null;

  return JSON.parse(atob(token.split(".")[1]));
}

export default function App() {
  const tokenUser = getUserFromToken();
  const [user, setUser] = useState(tokenUser);
  const [account, setAccount] = useState(null);
  const [accountError, setAccountError] = useState("");

  function handleSignIn(signedInUser) {
    setAccount(null);
    setAccountError("");
    setUser(signedInUser);
  }

  function handleLogout() {
    logout();
    setAccount(null);
    setAccountError("");
    setUser(null);
  }

  function handleCompanySelected(company) {
    setAccount(function (current) {
      if (!current) return current;

      return { ...current, company };
    });
  }

  function handleCompanyUpdated(company) {
    setAccount(function (current) {
      if (
        !current ||
        !current.company ||
        current.company._id !== company._id
      ) {
        return current;
      }

      return { ...current, company };
    });
  }

  useEffect(function () {
    if (!user) return;

    const controller = new AbortController();

    getCurrentUser({ signal: controller.signal })
      .then(function (data) {
        if (controller.signal.aborted) return;

        setAccount(data);
        setAccountError("");
      })
      .catch(function (error) {
        if (controller.signal.aborted) return;

        if (error.response && error.response.status === 401) {
          logout();
          setAccount(null);
          setAccountError("");
          setUser(null);
          return;
        }

        let message = "Unable to load your account. Refresh the page to try again.";

        if (
          error.response &&
          error.response.data &&
          error.response.data.message
        ) {
          message = error.response.data.message;
        }

        setAccountError(message);
      });

    return function () {
      controller.abort();
    };
  }, [user]);

  const currentAccount =
    account && user && account.user._id === user._id
      ? account
      : null;

  const permissions = getPermissions(
    currentAccount && currentAccount.user
  );

  const pageProps = {
    loggedIn: Boolean(user),
    account: currentAccount,
    accountError,
    permissions,
    selectedCompanyId: tokenUser && tokenUser.selected_company_id,
    onCompanySelected: handleCompanySelected,
    onCompanyUpdated: handleCompanyUpdated,
  };

  return (
    <div>
      <Navbar
        user={user}
        permissions={permissions}
        handleLogout={handleLogout}
      />

      <Routes>
        <Route path="/" element={<Homepage />} />
        <Route path="/sign-up" element={<SignupPage />} />

        <Route
          path="/sign-in"
          element={<SignInPage setUser={handleSignIn} />}
        />

        <Route
          path="/dashboard"
          element={
            user
              ? <Dashboard key={currentAccount?.company?._id} {...pageProps} />
              : <Navigate to="/sign-in" replace />
          }
        />

        <Route
          path="/pos"
          element={
            <ProtectedPage
              {...pageProps}
              Page={PosPage}
              allowed={permissions.canUseSales}
            />
          }
        />

        <Route
          path="/orders"
          element={
            <ProtectedPage
              {...pageProps}
              Page={OrdersPage}
              allowed={permissions.canUseSales}
            />
          }
        />

        <Route
          path="/products"
          element={
            <ProtectedPage
              {...pageProps}
              Page={ProductsPage}
              allowed={permissions.canViewCatalog}
            />
          }
        />

        <Route
          path="/categories"
          element={
            <ProtectedPage
              {...pageProps}
              Page={CategoriesPage}
              allowed={permissions.canViewCatalog}
            />
          }
        />

        <Route
          path="/stock-movements"
          element={
            <ProtectedPage
              {...pageProps}
              Page={StockMovementsPage}
              allowed={permissions.canViewInventory}
            />
          }
        />

        <Route
          path="/inventory"
          element={
            <ProtectedPage
              {...pageProps}
              Page={InventoryDashboardPage}
              allowed={permissions.canViewInventory}
            />
          }
        />

        <Route
          path="/employees"
          element={
            <ProtectedPage
              {...pageProps}
              Page={EmployeesPage}
              allowed={permissions.canViewEmployees}
            />
          }
        />

        <Route
          path="/companies"
          element={
            <ProtectedPage
              {...pageProps}
              Page={CompaniesPage}
              allowed={permissions.canManageCompanies}
              needsCompany={false}
            />
          }
        />

        <Route
          path="/settings"
          element={
            <ProtectedPage
              {...pageProps}
              Page={SettingsPage}
              allowed={permissions.canManageSettings}
            />
          }
        />
      </Routes>
    </div>
  );
}
