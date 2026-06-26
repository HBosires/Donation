import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import DashboardApp from "./dashboard/App";
import "./responsive.css";

function App() {
  return (
    <BrowserRouter basename="/tbof-admin-d1MSGv3foDE">
      <Routes>
        <Route path="/*" element={<DashboardApp />} />
      </Routes>
    </BrowserRouter>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode><App /></React.StrictMode>
);
