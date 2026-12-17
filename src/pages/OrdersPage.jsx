import { useEffect, useRef, useState } from "react";
import { getAllOrders, deleteOrder, generateReceipt } from "../services/orderService";
import { formatMoney } from "../utils/pos";

const paymentNames = {
  cash: "Cash",
  credit_card: "Credit card",
  debit_card: "Debit card",
  benefit_pay: "BenefitPay",
};

export default function OrdersPage({ user, company }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const detailsDialog = useRef(null);
  const canArchive = user.is_superuser || user.role.code === "cashier_manager";

  async function loadOrders() {
    try {
      setOrders(await getAllOrders());
    } finally {
      setLoading(false);
    }
  }

  function showDetails(order) {
    setSelectedOrder(order);
    detailsDialog.current.showModal();
  }

  function closeDetails() {
    detailsDialog.current.close();
    setSelectedOrder(null);
  }

  async function downloadReceipt(order) {
    if (busy || order.status !== "completed") return;
    setBusy(true);
    try {
      const blob = await generateReceipt(order._id);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "receipt-" + order.receipt_number + ".pdf";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    } finally {
      setBusy(false);
    }
  }

  async function archiveOrder(order) {
    if (!canArchive || busy) return;
    if (!window.confirm("Archive this order? It will be hidden from the list. Stock and payments stay unchanged.")) return;
    setBusy(true);
    try {
      await deleteOrder(order._id);
      setOrders(orders.filter(function (item) { return item._id !== order._id; }));
      closeDetails();
    } finally {
      setBusy(false);
    }
  }

  useEffect(function () {
    loadOrders();
  }, []);

  return (
    <div className="orders-page">
      <h1>Orders</h1>
      <p>{company.name} · {canArchive ? "All company orders" : "Your orders"}</p>

      {loading ? <p>Loading orders...</p> : orders.length === 0 ? <p>No orders found.</p> : <div className="orders-table">
        <table>
          <thead><tr><th>Receipt</th><th>Date</th><th>Payment</th><th>Total</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {orders.map(function (order) {
              return <tr key={order._id}>
                <td>{order.receipt_number || "Canceled order"}</td>
                <td>{new Date(order.paid_at || order.createdAt).toLocaleString()}</td>
                <td>{paymentNames[order.payment_method] || "-"}</td>
                <td>{formatMoney(order.total_amount, order.currency)}</td>
                <td>{order.status}</td>
                <td><div className="order-actions">
                  <button type="button" onClick={function () { showDetails(order); }}>View</button>
                  <button type="button" disabled={busy || order.status !== "completed"} onClick={function () { downloadReceipt(order); }}>Receipt</button>
                  {canArchive && <button type="button" disabled={busy} onClick={function () { archiveOrder(order); }}>Archive</button>}
                </div></td>
              </tr>;
            })}
          </tbody>
        </table>
      </div>}

      <dialog ref={detailsDialog} aria-labelledby="order-details-heading">
        <h2 id="order-details-heading">Order details</h2>
        {selectedOrder && <div>
          <p>{selectedOrder.receipt_number || "Canceled order"} · {selectedOrder.status}</p>
          <p>{new Date(selectedOrder.paid_at || selectedOrder.createdAt).toLocaleString()} · {paymentNames[selectedOrder.payment_method] || "-"}</p>
          <div className="orders-table">
            <table>
              <thead><tr><th>Product</th><th>Code</th><th>Qty</th><th>Price</th><th>Tax</th><th>Total</th></tr></thead>
              <tbody>
                {selectedOrder.order_items.map(function (item) {
                  return <tr key={item.product_id}>
                    <td>{item.name}</td><td>{item.sku}</td><td>{item.quantity}</td>
                    <td>{formatMoney(item.price, selectedOrder.currency)}</td>
                    <td>{item.tax_rate}%</td>
                    <td>{formatMoney(item.line_total, selectedOrder.currency)}</td>
                  </tr>;
                })}
              </tbody>
            </table>
          </div>
          <p>Subtotal: {formatMoney(selectedOrder.subtotal, selectedOrder.currency)}</p>
          <p>Tax: {formatMoney(selectedOrder.tax_total, selectedOrder.currency)}</p>
          <p><strong>Total: {formatMoney(selectedOrder.total_amount, selectedOrder.currency)}</strong></p>
          {selectedOrder.status === "completed" && <p>Paid: {formatMoney(selectedOrder.amount_tendered, selectedOrder.currency)} · Change: {formatMoney(selectedOrder.change_due, selectedOrder.currency)}</p>}
          <button type="button" disabled={busy || selectedOrder.status !== "completed"} onClick={function () { downloadReceipt(selectedOrder); }}>Download receipt</button>
        </div>}
        <button type="button" onClick={closeDetails}>Close</button>
      </dialog>
    </div>
  );
}
