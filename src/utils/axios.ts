import axios from "axios";

const axiosInstance = axios.create({
  baseURL:  import.meta.env.VITE_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Only attach token if it exists
axiosInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");
    const realm = localStorage.getItem("realm");
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  if (realm && config.headers) {
    config.headers['X-Realm'] = realm; // or use 'Realm' if you prefer
  }
  return config;
});

export default axiosInstance;
