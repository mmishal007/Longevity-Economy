import { createRoot } from "react-dom/client";
import App from "./App";
import AuthProvider from "./components/AuthProvider";
import "./index.css";
import "./styles/longevity-design-system.css";

createRoot(document.getElementById("root")!).render(<AuthProvider><App /></AuthProvider>);
