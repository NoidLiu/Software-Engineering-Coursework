import axios from "axios";
const client = axios.create({
    baseURL: __API_URL__ ?? "http://localhost:8000/api/v1",
    timeout: 10000,
    headers: {
        "Content-Type": "application/json"
    }
});
let authToken = null;
let onUnauthorized = null;
client.interceptors.request.use((config) => {
    if (authToken) {
        config.headers = config.headers ?? {};
        config.headers.Authorization = `Bearer ${authToken}`;
    }
    return config;
});
client.interceptors.response.use((response) => response, (error) => {
    if (error.response?.status === 401 && onUnauthorized) {
        onUnauthorized();
    }
    return Promise.reject(error);
});
export const setAuthToken = (token) => {
    authToken = token;
};
export const setUnauthorizedHandler = (handler) => {
    onUnauthorized = handler;
};
export default client;
