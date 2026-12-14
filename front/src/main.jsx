import React from "react";
import ReactDOM from "react-dom/client";
import App from "./app/App.jsx";
import { store } from "./app/store.js";
import { Provider } from "react-redux";
import "../public/css/base.css";
import "../public/css/newbase.css";

import "../public/css/responsive.css";
import { Toaster } from "react-hot-toast";
import { registerServiceWorker } from "./components/serviceWorker.js";
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Provider store={store}>
      <Toaster />
      <App />
    </Provider>
  </React.StrictMode>
);

registerServiceWorker();
