import api from "./api";

export async function getAllPosSessions(options) {
  const { data } = await api.get("/pos", options);
  return data;
}

export async function createPosSession(opening_cash) {
  const { data } = await api.post("/pos", { opening_cash });
  return data;
}

export async function closePosSession(id, closing_cash) {
  const { data } = await api.post(`/pos/${id}/close`, { closing_cash });
  return data;
}
