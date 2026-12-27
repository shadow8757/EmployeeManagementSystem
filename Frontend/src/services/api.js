import axios from "axios";

const API = axios.create({
    baseURL: "https://employee-management-api-gh99.onrender.com/api",
  headers: {
    "Content-Type": "application/json",
  },
});

export default API;