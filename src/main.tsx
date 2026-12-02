import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import App from "./App";
import { UserProvider } from "./user";
import { VerticalProvider } from "./vertical";
import { buildId } from "./pendo-build.js";
import { forwardAgentEventsToPendo } from "./agents/telemetry";
import "./styles.css";

// Boot Pendo once, anonymously. UserProvider identifies the signed-in persona.
pendo.initialize({ buildId, visitor: { id: "" } });
forwardAgentEventsToPendo();

createRoot(document.getElementById("root")!).render(
  <HashRouter><VerticalProvider><UserProvider><App /></UserProvider></VerticalProvider></HashRouter>
);
