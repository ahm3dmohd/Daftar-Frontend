export function referenceId(value) {
  if (!value) return "";
  if (typeof value === "object") return String(value._id);
  return String(value);
}

export function calculateCart(lines) {
  let subtotal = 0;
  let tax = 0;

  const items = lines.map(function (line) {
    const amount = Math.round(line.price * 100) * Number(line.quantity);
    const lineTax = Math.round(amount * line.tax_rate / 100);

    subtotal += amount;
    tax += lineTax;

    return {
      ...line,
      line_total: (amount + lineTax) / 100,
    };
  });

  return {
    items,
    subtotal: subtotal / 100,
    tax: tax / 100,
    total: (subtotal + tax) / 100,
  };
}

export function formatMoney(value, currency = "SAR") {
  return new Intl.NumberFormat("en", {
    style: "currency",
    currency,
  }).format(value);
}

export function validCash(value) {
  const amount = Number(value);

  return value !== "" &&
    Number.isFinite(amount) &&
    amount >= 0 &&
    Number(amount.toFixed(2)) === amount;
}

export function validQuantity(value, stock) {
  const quantity = Number(value);

  return Number.isInteger(quantity) &&
    quantity > 0 &&
    quantity <= stock;
}

export function errorMessage(error, fallback) {
  if (error.response && error.response.data && error.response.data.message) {
    return error.response.data.message;
  }

  return error.message || fallback;
}
