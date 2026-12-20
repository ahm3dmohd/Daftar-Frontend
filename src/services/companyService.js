import api from './api'

export async function getCompanies() {
    const response = await api.get('/companies');
    return response.data;
}

export async function updateCompanyStatus(id, status) {
    const response = await api.patch(`/companies/${id}/status`, { status });
    return response.data;
}

export async function archiveCompany(id) {
    const response = await api.delete(`/companies/${id}`);
    return response.data;
}

export async function selectCompany(id) {
    const response = await api.post(`/companies/${id}/select`);
    localStorage.setItem('token', response.data.accessToken);
    return response.data.company;
}

export async function getPublicCompanies() {
    const response = await api.get('/companies/public');
    return response.data;
}

export async function getCompanySettings() {
    const response = await api.get('/company-settings');
    return response.data;
}

export async function updateCompanySettings(formData) {
    const response = await api.patch('/company-settings', formData);
    return response.data;
}





























