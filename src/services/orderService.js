import api from "./api";

export async function getAllOrders(options) {
  const response = await api.get("/orders", options);
  if (!Array.isArray(response.data)) throw new Error("Unexpected order history response.");
  return response.data;
}

export async function createOrder(orderData) {
  const response = await api.post("/orders", orderData);
  if (!response.data.order || !response.data.order._id) {
    throw new Error("The server did not confirm the saved order.");
  }
  return response.data.order;
}

export async function getReceipt(id) {
  try {
    const response = await api.get(`/orders/${id}/receipt`, { responseType: "blob" });
    if (!response.data.type.includes("pdf")) throw new Error("The server did not return a PDF receipt.");
    return response.data;
  } catch (error) {
    if (error.response && error.response.data instanceof Blob) {
      try { error.response.data = JSON.parse(await error.response.data.text()); }
      catch { /* Keep the original error if the body is not JSON. */ }
    }
    throw error;
  }
}
