/*DashboardPage.jsx*/
import React, { useState, useRef, useEffect } from "react";
import axios from "axios";
import "./DashboardPage.css";

export default function DashboardPage() {
  const [showDictionary, setShowDictionary] = useState(false);
  const [word, setWord] = useState("");
  const [definition, setDefinition] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Chat functionality state
  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [showChat, setShowChat] = useState(false);
  const [isVoiceMode, setIsVoiceMode] = useState(false); // ⭐ added

  const chatEndRef = useRef(null);

  // ===== VOICE SETUP =====
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  const recognition = SpeechRecognition ? new SpeechRecognition() : null;

  if (recognition) {
    recognition.continuous = false;
    recognition.lang = "en-IN";
    recognition.interimResults = false;
  }

  // 🔊 Speak Function
  const speak = (text) => {
    if (!window.speechSynthesis) return;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-IN";
    utterance.rate = 1;
    utterance.pitch = 1;

    window.speechSynthesis.speak(utterance);
  };

  // 🎤 Start Listening
  const startListening = () => {
    if (!recognition) {
      alert("Speech Recognition not supported in this browser");
      return;
    }

    setIsVoiceMode(true);

    recognition.start();

    recognition.onresult = (event) => {
      const speechText = event.results[0][0].transcript;
      console.log("You said:", speechText);

      sendMessage(speechText, true);
    };

    recognition.onerror = (event) => {
      console.error("Speech recognition error:", event.error);
    };
  };

  // Auto scroll to bottom when new messages arrive
  useEffect(() => {
    if (showChat) {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, showChat]);

  // Dictionary functionality
  const handleSearch = async () => {
    const q = word.trim().toLowerCase();
    if (!q) return;

    setLoading(true);
    setError("");
    setDefinition("");
    setSuggestions([]);

    try {
      const { data } = await axios.get("http://localhost:8080/api/layman", {
        params: { term: q },
      });

      if (data.found) {
        setDefinition(data.definition);
      } else {
        setDefinition("No definition found.");
        setSuggestions(data.suggestions || []);
      }
    } catch (e) {
      console.error(e);
      setError("Unable to fetch definition. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSuggestionClick = (s) => {
    setWord(s);
    setTimeout(() => handleSearch(), 0);
  };

  // Hugging Face API call function
  const callHuggingFace = async (question) => {
    try {
      const HF_MODEL = "distilbert-base-cased-distilled-squad";
      const response = await fetch(
        `https://api-inference.huggingface.co/models/${HF_MODEL}`,
        {
          method: "POST",
          headers: {
            Authorization:
              "Bearer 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",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            inputs: `Legal question: ${question}. Please explain in simple terms:`,
          }),
        }
      );

      const data = await response.json();

      return (
        data[0]?.generated_text ||
        "I'm sorry, I couldn't process your question at the moment."
      );
    } catch (error) {
      console.error("Hugging Face API Error:", error);
      return "I'm sorry, I couldn't process your question at the moment. Please try again.";
    }
  };

  // Free fallback AI
  const callFreeAI = async (question) => {
    const legalResponses = {
      fir: "FIR stands for First Information Report. It is a written document prepared by police when they receive information about a cognizable offense.",
      bail: "Bail is the temporary release of an accused person awaiting trial.",
      ipc: "IPC stands for Indian Penal Code. It defines crimes and punishments.",
      crpc: "CrPC stands for Code of Criminal Procedure.",
      "section 144":
        "Section 144 empowers a District Magistrate to prohibit assembly.",
    };

    const searchKey = question.toLowerCase();

    for (const [term, response] of Object.entries(legalResponses)) {
      if (searchKey.includes(term)) {
        return `📚 ${response}`;
      }
    }

    return `This seems to be a legal query. Please consult a lawyer for detailed advice.`;
  };

  // ⭐ UPDATED sendMessage
  const sendMessage = async (inputText = chatInput, voiceInput = false) => {
    if (!inputText.trim()) return;

    if (!voiceInput) {
      setIsVoiceMode(false);
    }

    const newMessages = [...messages, { from: "user", text: inputText }];
    setMessages(newMessages);
    setShowChat(true);

    try {
      const rasaResponse = await fetch(
        "http://localhost:5005/webhooks/rest/webhook",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sender: "user", message: inputText }),
        }
      );

      const rasaData = await rasaResponse.json();

      let botReply = "";

      if (rasaData && rasaData.length > 0 && rasaData[0].text) {
        botReply = rasaData[0].text;
      } else {
        botReply = await callFreeAI(inputText);
      }

      setMessages((prev) => [...prev, { from: "bot", text: botReply }]);

      if (voiceInput || isVoiceMode) {
        speak(botReply);
      }
    } catch (error) {
      const aiResponse = await callFreeAI(inputText);

      setMessages((prev) => [
        ...prev,
        { from: "bot", text: aiResponse },
      ]);

      if (voiceInput || isVoiceMode) {
        speak(aiResponse);
      }
    }

    setChatInput("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") sendMessage(chatInput, false);
  };

  const startNewChat = () => {
    setMessages([]);
    setShowChat(false);
    setChatInput("");
    setIsVoiceMode(false);
  };

  return (
  <div className="dashboard">
    {/* Sidebar */}
    <div className="sidebar">
      <div className="logo">🏛</div>

      <div className="menu">
        <button className="menu-btn" onClick={startNewChat}>
          ➕ New Chat
        </button>
      </div>

      <div className="footer-icon-container">
        <button
          className="footer-icon-btn"
          onClick={() => setShowDictionary(true)}
        >
          📚
        </button>
      </div>
    </div>

      {/* Chat Area */}
      <div className="chat-area">
        <div className="overlay"></div>

        <div className="topbar">
          <div className="profile-circle">
            <span className="profile">👤</span>
          </div>
        </div>

        {!showChat ? (
          <div className="welcome">
            <h2>Hello, how can I help you?</h2>
          </div>
        ) : (
          <div className="chat-messages">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`message ${
                  msg.from === "user"
                    ? "user-message"
                    : "bot-message"
                }`}
              >
                <div className="message-bubble">{msg.text}</div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>
        )}

        <div className="chat-input">
          <span className="plus-icon">+</span>

          <input
            type="text"
            placeholder="Ask Anything"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyDown={handleKeyDown}
          />

          <button
            className="send-btn"
            onClick={() => sendMessage(chatInput, false)}
          >
            ➤
          </button>

          <button className="mic-btn" onClick={startListening}>
            🎤
          </button>
        </div>
      </div>

      {/* Dictionary Modal */}
      {showDictionary && (
        <div className="dictionary-modal">
          <div className="dictionary-box">
            <h3>Layman's Dictionary</h3>

            <div className="search-row">
              <input
                type="text"
                value={word}
                onChange={(e) => setWord(e.target.value)}
                placeholder="Enter a word..."
                onKeyDown={(e) =>
                  e.key === "Enter" && handleSearch()
                }
              />

              <button
                className="search-btn"
                onClick={handleSearch}
                disabled={loading}
              >
                {loading ? "Searching..." : "Search"}
              </button>
            </div>

            {error && (
              <p style={{ color: "red", marginTop: 8 }}>
                {error}
              </p>
            )}

            <div
              className="definition-box"
              style={{ marginTop: 12 }}
            >
              {definition}
            </div>

            <button
              className="close-btn"
              onClick={() => setShowDictionary(false)}
              style={{ marginTop: 12 }}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}