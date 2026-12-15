import axios from "axios";
const devHost = typeof window !== "undefined" ? window.location.hostname : "localhost";
const devUrl = `http://${devHost}:5000`;
const liveUrl = 'https://gaming-1-0wbz.onrender.com';

export const BASE_URL = import.meta.env.PROD ? liveUrl : devUrl; // CRA: process.env.NODE_ENV === 'production'
export const imageBaseUrl = BASE_URL;

// purane code ki tarah /api yahin jod do
const API_URL = `${BASE_URL}/api`;

export async function apiSession(endpoint, method = 'GET', data = null, headersType) {
  try {
    const token = localStorage.getItem("access_token");
    const axiosConfig = {
      method,
      url: API_URL + endpoint,
      headers: {
        // form_data me Content-Type axios khud boundary ke saath set karta hai
        ...(headersType === "form_data" ? {} : { 'Content-Type': 'application/json' }),
        'Authorization': `Bearer ${token}`,
      },
      data,
    };
    const response = await axios(axiosConfig);
    return response.data;
  } catch (error) {
    if (error?.response?.data?.status === false && error?.response?.data?.msg === 'Please login') {
      localStorage.clear();
      window.location.reload();
    }
    console.error("API error:", error); // debugging ke liye
    return error?.response?.data;
  }
}

export async function apiSessionAlt(endpoint, method = 'GET') {
  return apiSession(endpoint, method);
}