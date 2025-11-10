import axios from "axios";

const client = axios.create({
  baseURL: (__API_URL__ as string) ?? "http://localhost:8000/api/v1",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json"
  },
  paramsSerializer: {
    indexes: null // render arrays as "?key=value&key=value" so FastAPI parses them correctly
  }
});

let authToken: string | null = null;
let onUnauthorized: (() => void) | null = null;

client.interceptors.request.use((config) => {
  if (authToken) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${authToken}`;
  }
  return config;
});

client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && onUnauthorized) {
      onUnauthorized();
    }
    return Promise.reject(error);
  }
);

export const setAuthToken = (token: string | null) => {
  authToken = token;
};

export const setUnauthorizedHandler = (handler: (() => void) | null) => {
  onUnauthorized = handler;
};

export default client;
