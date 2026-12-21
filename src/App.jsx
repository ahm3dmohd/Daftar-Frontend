import { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router";
import Navbar from "./components/Navbar";
import SignupPage from "./pages/SignupPage";
import Homepage from "./pages/Homepage";
import SignInPage from "./pages/SigninPage";
import Dashboard from "./pages/Dashboard";
import { logout, getCurrentUser } from "./services/authService";
import PosPage from "./pages/PosPage";
import OrdersPage from "./pages/OrdersPage";
import SalesPage from "./components/SalesPage";
import ProductsPage from "./pages/ProductsPage";
import CategoriesPage from "./pages/CategoriesPage";
import StockMovementsPage from "./pages/StockMovementsPage";
import InventoryDashboardPage from "./pages/InventoryDashboardPage";
import CompaniesPage from "./pages/CompaniesPage";
import SettingsPage from "./pages/SettingsPage";
import EmployeesPage from "./pages/EmployeesPage";


function App() {
  function getUserFromToken() {
    const token = localStorage.getItem("token");

    if (!token) return null;

    return JSON.parse(atob(token.split(".")[1]));
  };


  const [user, setUser] = useState(getUserFromToken());
  const [account, setAccount] = useState(null);

  function handleSignIn(signedInUser) {
    setAccount(null);
    setUser(signedInUser);
  }

  function handleLogout() {
    logout();
    setAccount(null);
    setUser(null);
  }

  useEffect(function () {
    if (!user) return;
    const controller = new AbortController();
    getCurrentUser({ signal: controller.signal }).then((data) => {
      if (!controller.signal.aborted) setAccount(data);
    });
    return function () { controller.abort(); };
  }, [user]);

  const currentAccount = account && user && account.user._id === user._id ? account : null;
  const accountUser = currentAccount && currentAccount.user;
  let canUseSales = false;
  if (accountUser && accountUser.is_active && accountUser.pos_enabled) {
    const role = accountUser.role;
    canUseSales = accountUser.is_superuser || Boolean(
      role && role.is_active && ["cashier", "cashier_manager"].includes(role.code)
    );
  }
    const isAdmin = Boolean(accountUser && accountUser.is_superuser);
  const canManageEmployees = isAdmin || Boolean(
    accountUser && accountUser.role && ["cashier_manager", "inventory_manager"].includes(accountUser.role.code)
  );

  return (
    <div>
      <Navbar user={user} canUseSales={canUseSales} isAdmin={isAdmin} canManageEmployees={canManageEmployees} handleLogout={handleLogout} />      <Routes>
        <Route path="/" element={<Homepage />} />
        <Route path="/sign-up" element={<SignupPage />} />
        <Route path="/sign-in" element={<SignInPage setUser={handleSignIn} />} />
        <Route
          path="/dashboard"
          element={user ? <Dashboard user={user} /> : <Navigate to="/sign-in" />}
        />
        <Route 
          path="/pos"
          element={user ? <SalesPage account={currentAccount} allowed={canUseSales} Page={PosPage} /> : <Navigate to="/sign-in" />}
        />
        <Route
          path="/orders"
          element={user ? <SalesPage account={currentAccount} allowed={canUseSales} Page={OrdersPage} /> : <Navigate to="/sign-in" />}
        />
        <Route
          path="/products"
          element={user ? <ProductsPage /> : <Navigate to="/sign-in" />}
        />
        <Route
          path="/categories"
          element={user ? <CategoriesPage /> : <Navigate to="/sign-in" />}
        />
        <Route
          path="/stock-movements"
          element={user ? <StockMovementsPage /> : <Navigate to="/sign-in" />}
        />
        <Route
          path="/inventory"
          element={user ? <InventoryDashboardPage /> : <Navigate to="/sign-in" />}
        />
                <Route
          path="/companies"
          element={user ? <CompaniesPage /> : <Navigate to="/sign-in" />}
        />
        <Route
          path="/settings"
          element={user ? <SettingsPage /> : <Navigate to="/sign-in" />}
        />
        <Route
          path="/employees"
          element={user ? <EmployeesPage account={currentAccount} /> : <Navigate to="/sign-in" />}
        />        
      </Routes>
    </div>
  );
}

export default App;
