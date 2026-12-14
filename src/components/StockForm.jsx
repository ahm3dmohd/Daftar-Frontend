import { useState } from "react";

// kind is "receive" (add new stock) or "adjust" (fix the count, can be negative)
function StockForm({ product, kind, onSave, onCancel }) {
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    if (kind === "receive") {
      onSave({ quantity: Number(quantity), reason });
    } else {
      onSave({ quantity_delta: Number(quantity), reason });
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>
        {kind === "receive" ? "Receive stock" : "Adjust stock"}: {product.name}
      </h2>
      <p>Current quantity: {product.quantity}</p>

      <label>
        {kind === "receive" ? "Quantity received" : "Change (e.g. -2 for broken items)"}
        <input
          type="number"
          step="1"
          min={kind === "receive" ? "1" : undefined}
          value={quantity}
          onChange={(event) => setQuantity(event.target.value)}
          required
        />
      </label>

      <label>
        Reason
        <input
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          required={kind === "adjust"}
        />
      </label>

      <button type="submit">Save</button>
      <button type="button" onClick={onCancel}>Cancel</button>
    </form>
  );
}

export default StockForm;
