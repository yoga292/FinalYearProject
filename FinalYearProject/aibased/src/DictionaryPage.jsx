// DictionaryPage.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./DictionaryPage.css";

export default function DictionaryPage() {
  const [word, setWord] = useState(""); // input field
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleSearch = async () => {
    if (!word.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const { data } = await axios.get("http://localhost:8080/api/layman", {
        params: { term: word.toLowerCase().trim() }, // ✅ normalize before sending
      });

      if (data.found) {
        setResult({
          found: true,
          definition: data.definition,
          source: data.source || "JSON",
        });
      } else {
        setResult({
          found: false,
          suggestions: data.suggestions || [],
        });
      }
    } catch (e) {
      console.error("Error fetching:", e);
      setError("Unable to fetch definition. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSuggestion = (suggestion) => {
    setWord(suggestion);
    handleSearch();
  };

  return (
    <div className="dictionary-page">
      <div className="dictionary-container">
        <h2>Layman's Dictionary</h2>

        <div className="search-box">
          <input
            type="text"
            value={word}
            onChange={(e) => setWord(e.target.value)}
            placeholder="Enter a legal term..."
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          />
          <button
            className="search-btn"
            onClick={handleSearch}
            disabled={loading}
          >
            {loading ? "Searching..." : "Search"}
          </button>
        </div>

        {error && <p style={{ color: "red" }}>{error}</p>}

        {/* Definition display */}
        {result?.found && (
          <div className="definition-display">
            <textarea readOnly value={result.definition}></textarea>
            <p style={{ opacity: 0.6, marginTop: "8px" }}>
              Source: {result.source}
            </p>
          </div>
        )}

        {/* Suggestions if no exact match */}
        {!result?.found && result?.suggestions?.length > 0 && (
          <div className="suggestions">
            <p>No exact match. Did you mean:</p>
            <ul>
              {result.suggestions.map((s) => (
                <li key={s}>
                  <button
                    onClick={() => handleSuggestion(s)}
                    style={{
                      border: "none",
                      background: "transparent",
                      textDecoration: "underline",
                      cursor: "pointer",
                      color: "blue",
                    }}
                  >
                    {s}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* No result at all */}
        {!result?.found && result && !result.suggestions?.length && (
          <p style={{ marginTop: "12px" }}>No definition found.</p>
        )}

        <button className="close-btn" onClick={() => navigate("/")}>
          Close
        </button>
      </div>
    </div>
  );
}