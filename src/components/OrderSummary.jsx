import { formatMoney } from "../utils/pos";

export default function OrderSummary({ order, onReceipt, downloading }) {
  const currency = order.currency || "SAR";
  return (
    <section className="panel" aria-labelledby="sale-heading">
      <h2 id="sale-heading">Saved sale: {order.receipt_number}</h2>
      <p>{new Date(order.paid_at || order.createdAt).toLocaleString()} · {order.payment_method}</p>
      {order.order_items.map(function (item) {
        return <div className="summary-line" key={item.product_id}><span>{item.name} × {item.quantity}</span><span>{formatMoney(item.line_total, currency)}</span></div>;
      })}
      <p>Subtotal: {formatMoney(order.subtotal, currency)}</p>
      <p>Tax: {formatMoney(order.tax_total, currency)}</p>
      <p><strong>Total: {formatMoney(order.total_amount, currency)}</strong></p>
      <p>Paid: {formatMoney(order.amount_tendered, currency)} · Change: {formatMoney(order.change_due, currency)}</p>
      <button type="button" disabled={downloading} onClick={function () { onReceipt(order); }}>
        {downloading ? "Downloading receipt…" : "Download PDF receipt"}
      </button>
    </section>
  );
}
