import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

console.log("React app starting...");
const rootElement = document.getElementById("root");
console.log("Root element:", rootElement);

if (rootElement) {
  try {
    createRoot(rootElement).render(<App />);
    console.log("React app rendered successfully");
  } catch (error) {
    console.error("Error rendering React app:", error);
  }
} else {
  console.error("Root element not found!");
}
