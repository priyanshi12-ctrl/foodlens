import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Service worker registration is handled by vite-plugin-pwa (auto-injected),
// which precaches the built JS/CSS so offline works after the first visit.
