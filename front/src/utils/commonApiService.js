import axios from "axios";
let devUrl = 'http://localhost:6150/api';
let liveUrl = 'https://gaming-1-0wbz.onrender.com/api';
let base_url = liveUrl;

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
    const response = await axios(axiosConfig); // Define response first
    return response.data;
  } catch (error) {
    if (error?.response?.data?.status === false && error?.response?.data?.msg === 'Please login') { // Move the condition here
      localStorage.clear();
      // window.location.url = `https://rkadda.in/login/`
      // window.location.href = `http://localhost:5174/login/`

      window.location.reload();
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
    const response = await axios(axiosConfig); // Define response first
    return response.data;
  } catch (error) {
    if (error?.response?.data?.status === false && error?.response?.data?.msg === 'Please login') {
      localStorage.clear();
      // window.location.url = `https://rkadda.in/login/`
      // window.location.href = `http://localhost:5174/login/`
      window.location.reload();
    }
    return error?.response?.data
  }
}
