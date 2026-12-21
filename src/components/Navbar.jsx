import { Link } from "react-router";

export default function Navbar({ user, permissions, handleLogout }) {
  return (
    <nav>
      <Link to="/">Homepage</Link>

      {user ? (
        <>
          <Link to="/dashboard">Dashboard</Link>

          {permissions.canUseSales && <Link to="/pos">POS</Link>}
          {permissions.canUseSales && <Link to="/orders">Orders</Link>}

          {permissions.canViewCatalog && (
            <>
              <Link to="/products">Products</Link>
              <Link to="/categories">Categories</Link>
            </>
          )}

          {permissions.canViewInventory && (
            <>
              <Link to="/stock-movements">Stock Movements</Link>
              <Link to="/inventory">Inventory</Link>
            </>
          )}

          {permissions.canViewEmployees && (
            <Link to="/employees">Employees</Link>
          )}

          {permissions.canManageCompanies && (
            <Link to="/companies">Companies</Link>
          )}

          {permissions.canManageSettings && (
            <Link to="/settings">Settings</Link>
          )}

          <button onClick={handleLogout}>Sign Out</button>
        </>
      ) : (
        <>
          <Link to="/sign-up">Sign Up</Link>
          <Link to="/sign-in">Sign In</Link>
        </>
      )}
    </nav>
  );
}