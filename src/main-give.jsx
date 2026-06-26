import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import DonationForm from "./donation-form/DonationForm";
import "./responsive.css";

function App() {
  return (
    <BrowserRouter basename="/give">
      <Routes>
        <Route path="/*" element={<DonationForm />} />
      </Routes>
    </BrowserRouter>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode><App /></React.StrictMode>
);
