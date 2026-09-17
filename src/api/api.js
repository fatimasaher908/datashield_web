import axios from "axios";

const api = axios.create({
  baseURL: "https://localhost:8383",
  withCredentials: true, // sends HTTP-only cookies
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      alert("Your session has expired. Please log in again.");

      window.location.href = "/login";
    }

    return Promise.reject(error);
  }
);

export default api;                                       