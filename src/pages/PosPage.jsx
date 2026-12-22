import { useEffect, useRef, useState } from "react";
import { getProducts } from "../services/productService";
import { getCategories } from "../services/categoryService";
import { getAllPosSessions, createPosSession, closePosSession } from "../services/posServices";
import { createOrder, generateReceipt } from "../services/orderService";
import { calculateCart, formatMoney, getCurrencyDigits, validCash, validQuantity } from "../utils/pos";

export default function PosPage({ user, company }) {
  const currency = company.currency;
  const factor = 10 ** getCurrencyDigits(currency);
  const cashStep = 1 / factor;
  const storageKey = "daftar-pos:" + user._id + ":" + company._id;
  const [cart, setCart] = useState(function () {
    const saved = sessionStorage.getItem(storageKey);
    if (saved) return JSON.parse(saved);
    return [];
  });
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [openingCash, setOpeningCash] = useState("");
  const [closingCash, setClosingCash] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [cash, setCash] = useState("");
  const [closedSession, setClosedSession] = useState(null);
  const [completedOrder, setCompletedOrder] = useState(null);
  const [downloading, setDownloading] = useState(false);
  const receiptDialog = useRef(null);

  const activeSession = sessions.find(function (session) {
    return session.status === "opened" && session.open_by_id === user._id;
  });
  const totals = calculateCart(cart, currency);
  const invalidCart = cart.some(function (line) {
    const product = products.find(function (item) { return item._id === line.product_id; });
    return !product || !validQuantity(line.quantity, product.quantity) ||
      product.price !== line.price || product.tax_rate !== line.tax_rate;
  });
  const validPayment = paymentMethod !== "cash" ||
    (validCash(cash, currency) && Math.round(Number(cash) * factor) >= Math.round(totals.total * factor));
  const locked = busy || loading;
  const canCheckout = !locked && activeSession && cart.length > 0 && !invalidCart && validPayment;
  const filteredProducts = products.filter(function (product) {
    const matchesCategory = selectedCategory === "all" ||
      (product.category_id && product.category_id._id === selectedCategory);
    return product.quantity > 0 && matchesCategory;
  });

  async function loadPos() {
    try {
      const productData = await getProducts();
      const sessionData = await getAllPosSessions();
      const categoryData = await getCategories();
      setProducts(productData);
      setSessions(sessionData);
      setCategories(categoryData);
    } finally {
      setLoading(false);
    }
  }

  function addProduct(product) {
    if (locked || !activeSession || product.quantity < 1) return;
    const line = cart.find(function (item) { return item.product_id === product._id; });

    if (line) {
      if (Number(line.quantity) >= product.quantity) return;
      changeQuantity(product._id, Number(line.quantity) + 1);
    } else {
      setCart([...cart, {
        product_id: product._id,
        name: product.name,
        price: product.price,
        tax_rate: product.tax_rate,
        quantity: 1,
      }]);
    }
  }

  function changeQuantity(productId, quantity) {
    setCart(cart.map(function (item) {
      if (item.product_id === productId) return { ...item, quantity };
      return item;
    }));
  }

  function removeProduct(productId) {
    setCart(cart.filter(function (item) { return item.product_id !== productId; }));
  }

  async function openSession(event) {
    event.preventDefault();
    if (locked || activeSession || !validCash(openingCash, currency)) return;
    setBusy(true);
    try {
      const session = await createPosSession(Number(openingCash));
      setSessions([session, ...sessions]);
      setOpeningCash("");
      setClosedSession(null);
    } finally {
      setBusy(false);
    }
  }

  async function closeSession(event) {
    event.preventDefault();
    if (locked || !activeSession || cart.length > 0 || !validCash(closingCash, currency)) return;
    setBusy(true);
    try {
      const session = await closePosSession(activeSession._id, Number(closingCash));
      setSessions(sessions.map(function (item) { return item._id === session._id ? session : item; }));
      setClosedSession(session);
      setClosingCash("");
      setCash("");
    } finally {
      setBusy(false);
    }
  }

  async function checkout(event) {
    event.preventDefault();
    if (!canCheckout) return;
    setBusy(true);
    try {
      const order = await createOrder({
        session_id: activeSession._id,
        order_items: cart.map(function (line) {
          return { product_id: line.product_id, quantity: Number(line.quantity) };
        }),
        payment_method: paymentMethod,
        amount_tendered: paymentMethod === "cash" ? Number(cash) : totals.total,
      });

      setCompletedOrder(order);
      setCart([]);
      setCash("");
      sessionStorage.removeItem(storageKey);
      receiptDialog.current.showModal();
      setProducts(await getProducts());
    } finally {
      setBusy(false);
    }
  }

  async function downloadReceipt() {
    if (downloading) return;
    setDownloading(true);
    try {
      const blob = await generateReceipt(completedOrder._id);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "receipt-" + completedOrder.receipt_number + ".pdf";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      receiptDialog.current.close();
    } finally {
      setDownloading(false);
    }
  }

  function closeReceipt() {
    receiptDialog.current.close();
  }

  useEffect(function () {
    loadPos();
  }, []);

  useEffect(function () {
    sessionStorage.setItem(storageKey, JSON.stringify(cart));
  }, [cart, storageKey]);

  return (
    <div className="pos-page">
      <div className="pos-header">
        <h1>Point of sale</h1><p>{company.name} · {currency}</p>
      </div>
      {loading && <p>Loading products and your till...</p>}

      <section className="panel pos-till">
        <h2>Your till</h2>
        {activeSession ? <div className="pos-till-controls">
          <p>Open · Opening cash: {formatMoney(activeSession.opening_cash, currency)}</p>
          <form onSubmit={closeSession} className="pos-till-form">
            <label htmlFor="closing-cash">Closing cash</label>
            <input id="closing-cash" type="number" min="0" step={cashStep} required value={closingCash} disabled={locked} onChange={function (event) { setClosingCash(event.target.value); }} />
            <button disabled={locked || cart.length > 0 || !validCash(closingCash, currency)}>Close till</button>
          </form>
          {cart.length > 0 && <span>Finish or clear the sale before closing.</span>}
        </div> : <form onSubmit={openSession} className="pos-till-form">
          <label htmlFor="opening-cash">Opening cash</label>
          <input id="opening-cash" type="number" min="0" step={cashStep} required value={openingCash} disabled={locked} onChange={function (event) { setOpeningCash(event.target.value); }} />
          <button disabled={locked || !validCash(openingCash, currency)}>Open till</button>
          <span>Open your till before adding products.</span>
        </form>}
        {closedSession && <div className="pos-till-summary">
          <p>Expected cash: {formatMoney(closedSession.expected_cash, currency)}</p>
          <p>Counted cash: {formatMoney(closedSession.closing_cash, currency)}</p>
          <p>Difference: {formatMoney(closedSession.cash_difference, currency)}</p>
        </div>}
      </section>

      <div className="pos-columns">
        <section className="panel pos-products">
          <div className="pos-product-header">
            <h2>Products</h2>
            <div className="pos-categories" role="group" aria-label="Product categories">
              <button type="button" aria-pressed={selectedCategory === "all"} onClick={function () { setSelectedCategory("all"); }}>All</button>
              {categories.map(function (category) {
                return <button type="button" key={category._id} aria-pressed={selectedCategory === category._id} onClick={function () { setSelectedCategory(category._id); }}>{category.name}</button>;
              })}
            </div>
          </div>
          {!loading && filteredProducts.length === 0 && <p>No available products found.</p>}
          <div className="product-grid">
            {filteredProducts.map(function (product) {
              const line = cart.find(function (item) { return item.product_id === product._id; });
              const atLimit = line && Number(line.quantity) >= product.quantity;
              return <div className="product-card" key={product._id}>
                <h3>{product.name}</h3>
                <p>{formatMoney(product.price, currency)}</p>
                <button type="button" aria-label={"Add " + product.name} disabled={locked || !activeSession || atLimit} onClick={function () { addProduct(product); }}>Add</button>
              </div>;
            })}
          </div>
        </section>

        <section className="panel pos-cart">
          <div className="page-header">
            <h2>Cart</h2>
            <button type="button" disabled={locked || cart.length === 0} onClick={function () { setCart([]); }}>Clear cart</button>
          </div>
          <div className="pos-cart-items">
            {cart.length === 0 && <p>Your cart is empty. Add products to start a sale.</p>}
            {totals.items.map(function (line) {
              const product = products.find(function (item) { return item._id === line.product_id; });
              const stock = product ? product.quantity : 0;
              return <div className="cart-line" key={line.product_id}>
                <div className="page-header">
                  <h3>{line.name}</h3>
                  <button type="button" aria-label={"Remove " + line.name} disabled={locked} onClick={function () { removeProduct(line.product_id); }}>Remove</button>
                </div>
                <p>{formatMoney(line.price, currency)} each · Tax {line.tax_rate}%</p>
                <div className="pos-cart-quantity">
                  <label htmlFor={"qty-" + line.product_id}>Qty</label>
                  <input id={"qty-" + line.product_id} aria-label={"Quantity for " + line.name} type="number" min="1" step="1" max={stock} required value={line.quantity} disabled={locked} onChange={function (event) { changeQuantity(line.product_id, event.target.value); }} />
                  <span>Stock: {stock} · Total: {formatMoney(line.line_total, currency)}</span>
                </div>
              </div>;
            })}
          </div>
          <div className="pos-checkout">
            {!loading && invalidCart && <p>Check stock and quantities. Remove and add items again if prices changed.</p>}
            <div className="pos-totals">
              <p>Subtotal: {formatMoney(totals.subtotal, currency)}</p>
              <p>Tax: {formatMoney(totals.tax, currency)}</p>
              <p><strong>Total: {formatMoney(totals.total, currency)}</strong></p>
            </div>

            <form onSubmit={checkout} className="pos-payment">
              <div className="field">
                <label htmlFor="payment-method">Payment method</label>
                <select id="payment-method" value={paymentMethod} disabled={locked} onChange={function (event) { setPaymentMethod(event.target.value); }}>
                  <option value="cash">Cash</option>
                  <option value="credit_card">Credit card</option>
                  <option value="debit_card">Debit card</option>
                  <option value="benefit_pay">BenefitPay</option>
                </select>
              </div>
              {paymentMethod === "cash" ? <>
                <div className="field">
                  <label htmlFor="cash-received">Cash received</label>
                  <input id="cash-received" type="number" min="0" step={cashStep} required value={cash} disabled={locked} onChange={function (event) { setCash(event.target.value); }} />
                </div>
                <p>Change: {formatMoney(Math.max(0, Number(cash) - totals.total), currency)}</p>
              </> : <p>Confirm payment on your terminal before completing the order.</p>}
              <button disabled={!canCheckout}>{busy ? "Please wait..." : "Complete sale"}</button>
            </form>
          </div>
        </section>
      </div>

      <dialog ref={receiptDialog} aria-labelledby="order-complete-heading">
        <h2 id="order-complete-heading">Order complete</h2>
        {completedOrder && <p>Receipt: {completedOrder.receipt_number}</p>}
        <button type="button" disabled={downloading} onClick={downloadReceipt}>{downloading ? "Downloading..." : "Download receipt"}</button>
        <button type="button" onClick={closeReceipt}>Cancel</button>
      </dialog>
    </div>
  );
}
