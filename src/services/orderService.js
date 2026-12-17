import api from './api'

export async function getAllOrders(options) {
    const response = await api.get('/orders', options);
    return response.data;
}

export async function getOrderById(id) {
    const response = await api.get(`/orders/${id}`);
    return response.data;
}

export async function createOrder(orderData) {
    const response = await api.post('/orders', orderData);
    return response.data.order;
}
export async function deleteOrder(id) {
    const response = await api.delete(`/orders/${id}`);
    return response.data;
}

export async function generateReceipt(id) {
    const response = await api.get(`/orders/${id}/receipt`, { responseType: 'blob' });
    return response.data;
}
