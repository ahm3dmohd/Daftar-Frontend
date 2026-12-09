import api from './api'

export async function getAllPosSessions() {
  const response = await api.get('/pos');
  return response.data;
}

export async function getPosSessionById(id) {
  const response = await api.get(`/pos/${id}`);
  return response.data;
}

export async function createPosSession(opening_cash){
    const response = await api.post('/pos', { opening_cash });
    return response.data;
}

export async function closePosSession(id, closing_cash) {
    const response = await api.post(`/pos/${id}/close`, { closing_cash });
    return response.data;
}