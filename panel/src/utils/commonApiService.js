import axios from "axios";

const devHost = typeof window !== "undefined" ? window.location.hostname : "localhost";
const baseOrigin = import.meta.env.PROD
  ? "https://gaming-1-0wbz.onrender.com"
  : `http://${devHost}:5000`;

const base_url = `${baseOrigin}/api`;
export const img_base_url = `${baseOrigin}/`;


export async function apiSession(endpoint, method = 'GET', data = null, headersType) {
  try {
    const plainHeader = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem("access_token")}`
    }
    const formDataHeader = {
      'Content-Type': 'multipart/form-data',
      'Authorization': `Bearer ${localStorage.getItem("access_token")}`
    }
    const axiosConfig = {
      method,
      url: base_url + endpoint,
      headers: headersType === "form_data" ? formDataHeader : plainHeader,
      data: data
    };
    const response = await axios(axiosConfig);
    return response.data;
  } catch (error) {
    if (error?.response?.data?.status === false && error?.response?.data?.msg === 'Please login') { // Move the condition here
      localStorage.clear();
      // window.location.url = `http://3.108.160.142/login/`
      window.location.reload()
    }
    return error?.response?.data
  }
}
export async function apiSessionAlt(endpoint, method = 'GET') {
  try {
    const axiosConfig = {
      method,
      url: base_url + endpoint,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem("access_token")}`
      }

    };
    const response = await axios(axiosConfig);
    return response.data;
  } catch (error) {
    if (error?.response?.data?.status === false && error?.response?.data?.msg === 'Please login') { // Move the condition here
      localStorage.clear();
      window.location.reload()
    }
    return error?.response?.data
  }
}

export async function apiSessionAlt2(endpoint, method = "GET", data = null) {
  console.log(data, "data")
  try {
    const config = {
      method,
      maxBodyLength: Infinity,
      url: base_url + endpoint,
      headers: {
        'Authorization': `Bearer ${localStorage.getItem("access_token")}`
      },
      data: data
    };
    const response = await axios.request(config);
    console.log(response, "res")
    return response.data;
  } catch (error) {
    console.log(error, "cat")

    if (error?.response?.data?.status === false && error?.response?.data?.msg === 'Please login') { // Move the condition here
      localStorage.clear();
      // window.location.url = `http://3.108.160.142/login/`
      window.location.reload()
    }
    console.error(error);
    throw error;
  }
}