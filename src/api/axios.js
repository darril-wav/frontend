import axios from 'axios';

const authApi = axios.create({
    baseURL: 'http://localhost:8001/api',
    headers: { 'Content-Type': 'application/json' },
});

const piecesApi = axios.create({
    baseURL: 'http://localhost:8002/api/v1',
    headers: { 'Content-Type': 'application/json' },
});

// Interceptor: agrega el token automáticamente a cada request
piecesApi.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Interceptor: si el token expira, redirige al login
piecesApi.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export { authApi, piecesApi };