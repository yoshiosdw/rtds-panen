
  import { createRoot } from "react-dom/client";
  import App from "./app/App.tsx";
  import "./styles/index.css";
  import { enableAutoSync } from "./app/services/syncService";

  // Enable background sync
  enableAutoSync();

  createRoot(document.getElementById("root")!).render(<App />);
  