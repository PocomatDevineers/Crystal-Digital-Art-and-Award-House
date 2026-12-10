import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./app/App";
import { ToastProvider } from "./app/components/ui/toast";
import "./styles/index.css";

// App entry point: mounts the router (BrowserRouter, so URLs are real paths,
// not hash fragments) around the app, which contains both the public site and
// the /admin dashboard. ToastProvider sits above everything so both the public
// forms and the admin dashboard share one notification layer.
createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <ToastProvider>
      <App />
    </ToastProvider>
  </BrowserRouter>
);