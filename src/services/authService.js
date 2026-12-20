
import api from './api'

async function signUp(formData){
        await api.post('/companies',formData)
}

async function signIn(formData){
    const response = await api.post('/auth/sign-in',formData)
    localStorage.setItem('token', response.data.accessToken);
    return response.data.user
}



async function getCurrentUser(options){
    const response = await api.get('/auth/me', options)
    return response.data
}

function logout(){

    localStorage.removeItem("token");

}

export {
  signUp,
  signIn,
  getCurrentUser,
  logout
};
