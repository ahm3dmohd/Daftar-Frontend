import { useEffect, useRef, useState } from "react";
import ProductCatalog from "../components/ProductCatalog";
import OrderSummary from "../components/OrderSummary";
import { getAllPosSessions, createPosSession, closePosSession } from "../services/posServices";
import { createOrder, getAllOrders, getReceipt } from "../services/orderService";
import {
  calculateCart,
  errorMessage,
  formatMoney,
  referenceId,
  validCash,
  validQuantity,
} from "../utils/pos";

function storedValue(key, fallback) {
  try {
    const value = sessionStorage.getItem(key);
    if (value) return JSON.parse(value);
  } catch { /* Start with an empty cart if browser storage is unavailable. */ }
  return fallback;
}

export default function PosPage({ user, company }) {
  const currency = company.currency || "SAR";
  const storageKey = `daftar-pos:${user._id}:${company._id}`;
  const pendingKey = `${storageKey}:pending`;
  const [cart, setCart] = useState(function () {
    const saved = storedValue(storageKey, []);
    return Array.isArray(saved) ? saved : [];
  });
  const [pending, setPending] = useState(function () { return storedValue(pendingKey, false); });
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState("loading");
  const [dataError, setDataError] = useState("");
  const [historyError, setHistoryError] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState("");
  const [reload, setReload] = useState(0);
  const [historyReload, setHistoryReload] = useState(0);
  const [openingCash, setOpeningCash] = useState("");
  const [closingCash, setClosingCash] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [cash, setCash] = useState("");
  const [savedOrder, setSavedOrder] = useState(false);
  const [closedSession, setClosedSession] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const mutation = useRef(false);

  useEffect(function () {
    try { sessionStorage.setItem(storageKey, JSON.stringify(cart)); } catch { /* Storage is optional. */ }
  }, [cart, storageKey]);

  useEffect(function () {
    const controller = new AbortController();
    const options = { signal: controller.signal };
    Promise.all([getProducts(options), getCategories(options), getAllPosSessions(options)])
      .then(function ([nextProducts, nextCategories, nextSessions]) {
        if (controller.signal.aborted) return;
        if (![nextProducts, nextCategories, nextSessions].every(Array.isArray)) throw new Error("Unexpected POS response from server.");
        setProducts(nextProducts); setCategories(nextCategories); setSessions(nextSessions);
        setDataError(""); setStatus("ready");
      })
      .catch(function (err) {
        if (!controller.signal.aborted) { setDataError(errorMessage(err, "Unable to load POS.")); setStatus("error"); }
      });
    return function () { controller.abort(); };
  }, [reload]);

  useEffect(function () {
    const controller = new AbortController();
    getAllOrders({ signal: controller.signal }).then(function (result) {
      if (!controller.signal.aborted) { setOrders(result); setHistoryError(""); }
    }).catch(function (err) {
      if (!controller.signal.aborted) setHistoryError(errorMessage(err, "Unable to load order history."));
    });
    return function () { controller.abort(); };
  }, [reload, historyReload]);

  const activeSession = sessions.find(function (session) {
    return session.status === "opened" && referenceId(session.open_by_id) === String(user._id);
  });
  const totals = calculateCart(cart);
  const invalidCart = cart.some(function (line) {
    const product = products.find(function (item) {
      return item._id === line.product_id;
    });

    return !product ||
      !validQuantity(line.quantity, product.quantity) ||
      product.price !== line.price ||
      product.tax_rate !== line.tax_rate;
  });

  const validPayment = paymentMethod !== "cash" ||
    (
      validCash(cash) &&
      Math.round(Number(cash) * 100) >= Math.round(totals.total * 100)
    );

  const locked = Boolean(busy) || Boolean(pending);

  const canAddProducts =
    !locked && Boolean(activeSession) && status === "ready";

  const canCheckout =
    !pending &&
    Boolean(activeSession) &&
    cart.length > 0 &&
    !invalidCart &&
    validPayment &&
    status === "ready";

  function refresh() {
    setStatus("loading");
    setReload(function (value) { return value + 1; });
  }

  function clearPending() {
    try { sessionStorage.removeItem(pendingKey); } catch { /* State still protects this page. */ }
    setPending(false);
  }

  function clearPaidCart() {
    // Also clear storage if checkout finishes after leaving the page.
    try {
      sessionStorage.removeItem(storageKey);
    } catch {
      /* The current cart still clears. */
    }

    setCart([]);
    setCash("");
    clearPending();
  }

  function refreshOrders() {
    setHistoryReload(function (value) {
      return value + 1;
    });
  }

  function addProduct(product) {
    if (!canAddProducts) return;
    setError("");
    setCart(function (current) {
      const exists = current.find(function (line) { return line.product_id === product._id; });
      if (exists) return current.map(function (line) {
        if (line.product_id !== product._id) return line;
        return { ...line, quantity: Math.min(product.quantity, Math.max(0, Number(line.quantity)) + 1) };
      });
      return current.concat({
        product_id: product._id,
        name: product.name,
        price: product.price,
        tax_rate: product.tax_rate,
        quantity: 1,
      });
    });
  }

  async function openSession(event) {
    event.preventDefault();
    if (mutation.current || !validCash(openingCash)) return;
    mutation.current = true; setBusy("opening"); setError(""); setNotice("");
    try {
      const session = await createPosSession(Number(openingCash));
      setSessions(function (current) { return [session].concat(current); });
      setOpeningCash(""); setClosedSession(false); setNotice("Your till is open.");
    } catch (err) { setError(errorMessage(err, "Unable to open till.")); refresh(); }
    finally { mutation.current = false; setBusy(""); }
  }

  async function closeSession(event) {
    event.preventDefault();
    if (mutation.current || pending || !activeSession || cart.length || !validCash(closingCash)) return;
    if (!window.confirm("Close your till with this counted cash amount?")) return;
    mutation.current = true; setBusy("closing"); setError(""); setNotice("");
    try {
      const session = await closePosSession(activeSession._id, Number(closingCash));
      setSessions(function (current) { return current.map(function (item) { return item._id === session._id ? session : item; }); });
      setClosedSession(session); setClosingCash(""); setCash(""); setNotice("Your till is closed.");
    } catch (err) { setError(errorMessage(err, "Unable to close till.")); refresh(); }
    finally { mutation.current = false; setBusy(""); }
  }

  async function checkout(event) {
    event.preventDefault();
    if (mutation.current || !canCheckout) return;
    mutation.current = true; setBusy("checkout"); setError(""); setNotice("");
    const marker = { sessionId: activeSession._id, submittedAt: new Date().toISOString(), total: totals.total,
      knownOrderIds: orders.map(function (order) { return order._id; }) };
    try {
      // Save before submitting so a reload cannot silently repeat an uncertain sale.
      try { sessionStorage.setItem(pendingKey, JSON.stringify(marker)); }
      catch { setError("Browser storage is unavailable. Enable session storage before submitting a sale."); return; }
      setPending(marker);
      const order = await createOrder({
        session_id: activeSession._id,
        order_items: cart.map(function (line) { return { product_id: line.product_id, quantity: Number(line.quantity) }; }),
        payment_method: paymentMethod,
        amount_tendered: paymentMethod === "cash" ? Number(cash) : totals.total,
      });
      setSavedOrder(order); setOrders(function (current) { return [order].concat(current); });
      clearPaidCart();
      setNotice(`Sale ${order.receipt_number} saved.`);
      refresh();
    } catch (err) {
      if (err.response && err.response.status < 500 && !err.response.data.order_id) {
        clearPending();
        setError(errorMessage(err, "Checkout was rejected.")); refresh();
      } else {
        setPending(marker);
        setError("Checkout could not be confirmed. Check recent orders before submitting again.");
        refreshOrders();
      }
    } finally { mutation.current = false; setBusy(""); }
  }

  async function downloadReceipt(order) {
    if (downloading) return;
    setDownloading(true); setError("");
    try {
      const blob = await getReceipt(order._id);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url; link.download = `receipt-${order.receipt_number}.pdf`;
      document.body.appendChild(link); link.click(); link.remove();
      window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    } catch (err) { setError(`${errorMessage(err, "Receipt download failed.")} Your sale is still saved.`); }
    finally { setDownloading(false); }
  }

  function restoreSavedSale(order) {
    setSavedOrder(order);
    clearPaidCart();
    setError("");
    setNotice(
      `Using saved sale ${order.receipt_number}. No new order was submitted.`
    );
    refresh();
  }

  return (
    <div className="pos-page">
      <div className="page-header"><div><h1>Point of sale</h1><p>{company.name} · {currency}</p></div>
        <button type="button" disabled={Boolean(busy) || status === "loading"} onClick={refresh}>Refresh POS</button>
      </div>
      {notice && <p className="status-message" role="status">{notice}</p>}
      {error && <p className="error-message" role="alert">{error}</p>}
      {dataError && <p className="error-message" role="alert">{dataError} <button type="button" onClick={refresh}>Retry POS data</button></p>}
      {status === "loading" && <p role="status">Loading products and your till…</p>}
      {pending && !busy && <section className="panel" aria-label="Unconfirmed checkout">
        <h2>Check your last checkout</h2><p>A checkout submitted at {new Date(pending.submittedAt).toLocaleString()} was not confirmed. Review recent orders below. Do not pay twice.</p>
        <button type="button" onClick={refreshOrders}>Check recent orders</button>
        <button type="button" onClick={function () {
          if (window.confirm("Have you verified that no order was created for this checkout?")) { clearPending(); setError(""); refresh(); }
        }}>I verified no sale was created</button>
      </section>}
      <section className="panel" aria-labelledby="till-heading">
        <h2 id="till-heading">Your till</h2>
        {activeSession ? <div><p>Open · Opening cash: {formatMoney(activeSession.opening_cash, currency)} · Session: {activeSession._id}</p>
          <form onSubmit={closeSession} className="form-row">
            <div className="field"><label htmlFor="closing-cash">Counted closing cash</label><input id="closing-cash" type="number" min="0" step="0.01" required value={closingCash} disabled={locked} onChange={function (event) { setClosingCash(event.target.value); }} /></div>
            <button disabled={locked || status !== "ready" || cart.length > 0 || !validCash(closingCash)}>{busy === "closing" ? "Closing…" : "Close till"}</button>
          </form>{cart.length > 0 && <p>Complete the sale or clear the cart before closing.</p>}
        </div> : <form onSubmit={openSession} className="form-row"><p>Open your own till before adding products.</p>
          <div className="field"><label htmlFor="opening-cash">Opening cash</label><input id="opening-cash" type="number" min="0" step="0.01" required value={openingCash} disabled={locked} onChange={function (event) { setOpeningCash(event.target.value); }} /></div>
          <button disabled={locked || status !== "ready" || !validCash(openingCash)}>{busy === "opening" ? "Opening…" : "Open till"}</button>
        </form>}
        {closedSession && <div role="status"><p>Expected cash: {formatMoney(closedSession.expected_cash, currency)}</p><p>Counted cash: {formatMoney(closedSession.closing_cash, currency)}</p><p>Difference: {formatMoney(closedSession.cash_difference, currency)}</p></div>}
      </section>
      <div className="pos-columns">
        <ProductCatalog products={products} categories={categories} cart={cart} currency={currency} onAdd={addProduct} disabled={!canAddProducts} />
        <section className="panel" aria-labelledby="cart-heading">
          <div className="page-header"><h2 id="cart-heading">Cart</h2><button type="button" disabled={locked || !cart.length} onClick={function () { setCart([]); }}>Clear cart</button></div>
          {!cart.length && <p>Your cart is empty. Add products to start a sale.</p>}
          {totals.items.map(function (line) {
            const product = products.find(function (item) { return item._id === line.product_id; });
            const stock = product ? product.quantity : 0;
            const valid = validQuantity(line.quantity, stock);
            return <div className="cart-line" key={line.product_id}>
              <h3>{line.name}</h3><p>{formatMoney(line.price, currency)} each · Tax {line.tax_rate}%</p>
              <label htmlFor={`qty-${line.product_id}`}>Quantity for {line.name}</label>
              <input id={`qty-${line.product_id}`} type="number" min="1" step="1" max={stock} value={line.quantity} disabled={locked} aria-invalid={!valid} onChange={function (event) {
                setCart(cart.map(function (item) { return item.product_id === line.product_id ? { ...item, quantity: event.target.value } : item; }));
              }} />
              <p>Available: {stock} · Line total: {formatMoney(line.line_total, currency)}</p>
              {!valid && status === "ready" && <p>Enter a whole quantity from 1 to {stock}, or remove this product.</p>}
              <button type="button" disabled={locked} onClick={function () { setCart(cart.filter(function (item) { return item.product_id !== line.product_id; })); }}>Remove {line.name}</button>
            </div>;
          })}
          {invalidCart && cart.length > 0 && status === "ready" && <p role="alert">Stock, prices, or tax changed. Remove affected items and add them again before paying.</p>}
          <p>Subtotal: {formatMoney(totals.subtotal, currency)}</p><p>Tax: {formatMoney(totals.tax, currency)}</p><p><strong>Total: {formatMoney(totals.total, currency)}</strong></p>
          <form onSubmit={checkout}>
            <div className="field"><label htmlFor="payment-method">Payment method</label><select id="payment-method" value={paymentMethod} disabled={locked} onChange={function (event) { setPaymentMethod(event.target.value); }}>
              <option value="cash">Cash</option><option value="credit_card">Credit card</option><option value="debit_card">Debit card</option><option value="benefit_pay">BenefitPay</option>
            </select></div>
            {paymentMethod === "cash" ? <div className="field"><label htmlFor="cash-received">Cash received</label><input id="cash-received" type="number" min="0" step="0.01" required value={cash} disabled={locked} onChange={function (event) { setCash(event.target.value); }} />
              <p>Change: {formatMoney(Math.max(0, Math.round((Number(cash) - totals.total) * 100) / 100), currency)}</p>
              {cash !== "" && !validPayment && <p>Enter enough cash to cover the total, with at most two decimal places.</p>}
            </div> : <p>Confirm payment on your terminal before saving this sale.</p>}
            <button disabled={Boolean(busy) || !canCheckout}>{busy === "checkout" ? "Saving sale…" : "Complete sale"}</button>
          </form>
        </section>
      </div>
      {savedOrder && <OrderSummary order={savedOrder} onReceipt={downloadReceipt} downloading={downloading} />}
      <section className="panel" aria-labelledby="orders-heading"><div className="page-header"><h2 id="orders-heading">Recent orders</h2><button type="button" disabled={Boolean(busy)} onClick={refreshOrders}>Refresh orders</button></div>
        {historyError && <p role="alert">{historyError}</p>}
        {!orders.length && !historyError && <p>No orders yet.</p>}
        {orders.map(function (order) {
          const canResolve = pending && referenceId(order.session_id) === pending.sessionId &&
            referenceId(order.cashier_id) === String(user._id) && order.total_amount === pending.total &&
            (!pending.knownOrderIds || !pending.knownOrderIds.includes(order._id));
          return <div className="order-row" key={order._id}><div><strong>{order.receipt_number}</strong><p>{new Date(order.paid_at || order.createdAt).toLocaleString()} · {order.payment_method} · {formatMoney(order.total_amount, order.currency)}</p></div>
            <button type="button" onClick={function () { setSavedOrder(order); }}>View {order.receipt_number}</button>
            {canResolve && <button type="button" onClick={function () { restoreSavedSale(order); }}>This is the submitted sale</button>}
          </div>;
        })}
      </section>
    </div>
  );
}
