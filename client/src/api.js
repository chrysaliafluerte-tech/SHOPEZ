import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:8000/api"
});

API.interceptors.request.use((req) => {
  const token = localStorage.getItem("shopez_token");
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});

export default API;
