import { useEffect, useState } from "react";
import { Link } from "react-router";
import { getProducts } from "../services/productService";
import { getAllOrders } from "../services/orderService";
import { formatMoney } from "../utils/pos";
import "./Dashboard.css";

function Overview({ permissions }) {
  const [products, setProducts] = useState(null);
  const [orders, setOrders] = useState(null);
  const { canUseSales, canViewInventory } = permissions;

  useEffect(() => {
    let active = true;
    getProducts().then(data => {
      if (active) setProducts(data);
    }).catch(() => { if (active) setProducts(false); });
    if (canUseSales) {
      getAllOrders().then(data => {
        if (active) setOrders(data);
      }).catch(() => { if (active) setOrders(false); });
    }
    return () => { active = false; };
  }, [canUseSales]);

  if (products === null) return <p>Loading products…</p>;
  const low = (products || []).filter(p => p.quantity <= p.reorder_level)
    .sort((a, b) => a.quantity - b.quantity);
  const metrics = [
    ["Products", products.length],
    ["Units in stock", (products || []).reduce((sum, p) => sum + p.quantity, 0)],
    ["Low stock", low.length],
  ];

  return (
    <>
      {products ? (
        <dl className="dash-metrics">
          {metrics.map(([label, value]) => (
            <div className="panel" key={label}>
              <dt>{label}</dt><dd>{value.toLocaleString()}</dd>
            </div>
          ))}
        </dl>
      ) : <p role="alert">Unable to load products.</p>}
      <div className="dash-columns">
        {products && (
          <section className="panel">
            <header><h2>Low stock</h2><Link to={canViewInventory ? "/inventory" : "/products"}>View all</Link></header>
            {!low.length && <p>All products are above their reorder levels.</p>}
            {low.slice(0, 5).map(p => (
              <div className="dash-row" key={p._id}>
                <div>{p.name}<small>Reorder level · {p.reorder_level}</small></div>
                <strong className={p.quantity > 0 ? "remaining" : "empty"}>
                  {p.quantity > 0 ? p.quantity + " left" : "Sold out"}
                </strong>
              </div>
            ))}
          </section>
        )}
        {canUseSales && (
          <section className="panel">
            <header><h2>Recent orders</h2><Link to="/orders">View all</Link></header>
            {orders === null && <p>Loading orders…</p>}
            {orders === false && <p role="alert">Unable to load orders.</p>}
            {orders?.length === 0 && <p>No orders yet.</p>}
            {orders && orders.slice(0, 5).map(order => (
              <div className="dash-row" key={order._id}>
                <div>{order.receipt_number || "Canceled order"}
                  <small>{new Date(order.createdAt).toLocaleDateString()} · {order.status}</small>
                </div>
                <strong>{formatMoney(order.total_amount, order.currency)}</strong>
              </div>
            ))}
          </section>
        )}
      </div>
    </>
  );
}

export default function Dashboard({ account, accountError, permissions, selectedCompanyId }) {
  if (accountError) return <p role="alert">{accountError}</p>;
  if (!account) return <p>Loading account…</p>;
  const { company, user } = account;
  const ready = permissions.canViewCatalog && company?.status === "active" &&
    (!user.is_superuser || selectedCompanyId === company._id);

  return (
    <main className="dashboard">
      <header className="dash-heading">
        <div>
          <h1>{ready ? company.name : "Daftar"} dashboard</h1>
          <small>Signed in as {user.username}</small>
        </div>
        <div className="dash-actions">
          {ready && <Link to="/products">Products</Link>}
          {ready && permissions.canViewInventory && <Link to="/inventory">Inventory</Link>}
          {permissions.canManageCompanies && <Link to="/companies">{ready ? "Switch company" : "Select company"}</Link>}
          {ready && permissions.canUseSales && <Link className="dash-pos" to="/pos">Open POS</Link>}
        </div>
      </header>
      {ready ? <Overview permissions={permissions} /> :
        <p>{permissions.canManageCompanies ? "Select an active company to see its dashboard." : "An active account and company are required."}</p>}
    </main>
  );
}
