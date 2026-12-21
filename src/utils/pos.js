export function getCurrencyDigits(currency = "SAR") {
  return new Intl.NumberFormat("en", { style: "currency", currency })
    .resolvedOptions().maximumFractionDigits;
}

export function calculateCart(lines, currency = "SAR") {
  const factor = 10 ** getCurrencyDigits(currency);
  let subtotal = 0;
  let tax = 0;

  const items = lines.map(function (line) {
    const amount = Math.round(line.price * factor) * Number(line.quantity);
    const lineTax = Math.round(amount * line.tax_rate / 100);

    subtotal += amount;
    tax += lineTax;

    return {
      ...line,
      line_total: (amount + lineTax) / factor,
    };
  });

  return {
    items,
    subtotal: subtotal / factor,
    tax: tax / factor,
    total: (subtotal + tax) / factor,
  };
}

export function formatMoney(value, currency = "SAR") {
  return new Intl.NumberFormat("en", {
    style: "currency",
    currency,
  }).format(value);
}

export function validCash(value, currency = "SAR") {
  const amount = Number(value);
  const digits = getCurrencyDigits(currency);

  return value !== "" && value !== null && value !== undefined &&
    Number.isFinite(amount) &&
    amount >= 0 &&
    Number(amount.toFixed(digits)) === amount;
}

export function validQuantity(value, stock) {
  const quantity = Number(value);

  return Number.isInteger(quantity) &&
    quantity > 0 &&
    quantity <= stock;
}
