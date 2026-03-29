/*App.js*/
import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import LoginPage from "./LoginPage";
import SignupPage from "./SignupPage";
import DashboardPage from "./DashboardPage";
import DictionaryPage from "./DictionaryPage";
import ChatbotPage from "./ChatbotPage"; // ⬅️ Import new chatbot page

export default function App() {
  return (
    <Router>
      <Routes>
        {/* Auth Pages */}
        <Route path="/" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />

        {/* Main App Pages */}
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/dictionary" element={<DictionaryPage />} />
        <Route path="/chatbot" element={<ChatbotPage />} /> {/* ⬅️ Add chatbot route */}
      </Routes>
    </Router>
  );
}
