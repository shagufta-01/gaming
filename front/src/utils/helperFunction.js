import Cookies from "js-cookie";

const devHost = typeof window !== "undefined" ? window.location.hostname : "localhost";
const devUrl = `http://${devHost}:5000`;
const liveUrl = 'https://gaming-1-0wbz.onrender.com';

// build ke time automatically sahi URL chunega
export const BASE_URL = import.meta.env.PROD ? liveUrl : devUrl; // CRA: process.env.NODE_ENV === 'production'
export const imageBaseUrl = BASE_URL;

export function safeParseCookie(key, fallback = null) {
  const raw = Cookies.get(key);
  if (!raw || raw === "undefined" || raw === "null") {
    return fallback;
  }
  try {
    return JSON.parse(raw);
  } catch (err) {
    return fallback;
  }
}

export function winnAmount(gameAmount, addCaseSetting) {
  const profit = (gameAmount * addCaseSetting) / 100;
  return gameAmount * 2 - profit * 2;
}