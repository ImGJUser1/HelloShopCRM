// index.jsx (or index.js)
import React from "react";
import { createRoot } from "react-dom/client";
import { HashRouter as Router } from "react-router-dom";
import App from "./App";

import "./styles/tailwind.css";
import "./styles/index.css";
import "./i18n"; // i18n init

const container = document.getElementById("root");

// ✅ Defensive check to avoid null error
if (!container) {
  throw new Error("❌ Root element not found. Check your index.html");
}

const root = createRoot(container);

root.render(
  <React.StrictMode>
    <Router>
      <App />
    </Router>
  </React.StrictMode>
);
