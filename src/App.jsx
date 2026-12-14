import { useState } from "react";
import { Navigate, Route, Routes } from "react-router";
import Navbar from "./components/Navbar";
import SignupPage from "./pages/SignupPage";
import Homepage from "./pages/Homepage";
import SignInPage from "./pages/SigninPage";
import Dashboard from "./pages/Dashboard";
import { logout } from "./services/authService";
import PosPage from "./pages/PosPage";
import ProductsPage from "./pages/ProductsPage";
import CategoriesPage from "./pages/CategoriesPage";
import StockMovementsPage from "./pages/StockMovementsPage";
import InventoryDashboardPage from "./pages/InventoryDashboardPage";


function App() {
  function getUserFromToken() {
    const token = localStorage.getItem("token");

    if (!token) return null;

    return JSON.parse(atob(token.split(".")[1]));
  };


  const [user, setUser] = useState(getUserFromToken());

  function handleLogout() {
    logout();
    setUser(null);
  }

  return (
    <div>
      <Navbar user={user} handleLogout={handleLogout} />
      <Routes>
        <Route path="/" element={<Homepage />} />
        <Route path="/sign-up" element={<SignupPage />} />
        <Route path="/sign-in" element={<SignInPage setUser={setUser} />} />
        <Route
          path="/dashboard"
          element={user ? <Dashboard user={user} /> : <Navigate to="/sign-in" />}
        />
        <Route 
          path="/pos"
          element={user ? <PosPage user={user} /> : <Navigate to="/sign-in" />}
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
      </Routes>
    </div>
  );
}

export default App;
