/*ChatbotPage.jsx*/
import React, { useState, useRef, useEffect } from "react";
import axios from "axios";

export default function ChatbotPage() {
  const [messages, setMessages] = useState([
    { from: "bot", text: "👋 Hello! I am your Indian Legal Assistant. Ask me about laws or legal terms." },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userText = input;
    setMessages((prev) => [...prev, { from: "user", text: userText }]);
    setInput("");
    setIsLoading(true);

    try {
      // Sending to Rasa Port 5005
      const response = await axios.post("http://localhost:5005/webhooks/rest/webhook", {
        sender: "user",
        message: userText,
      });

      if (response.data && response.data.length > 0) {
        response.data.forEach((reply) => {
          setMessages((prev) => [...prev, { from: "bot", text: reply.text }]);
        });
      } else {
        setMessages((prev) => [...prev, { from: "bot", text: "I couldn't process that. Please try again." }]);
      }
    } catch (error) {
      console.error("Connection Error:", error);
      setMessages((prev) => [...prev, { from: "bot", text: "⚠️ Error: Is Rasa running on port 5005?" }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>⚖️ Legal Chatbot</div>
      <div style={styles.chatBox}>
        {messages.map((msg, i) => (
          <div key={i} style={{ ...styles.message, justifyContent: msg.from === "user" ? "flex-end" : "flex-start" }}>
            <div style={{ ...styles.bubble, 
              background: msg.from === "user" ? "#4a90e2" : "#ffffff", 
              color: msg.from === "user" ? "#fff" : "#333",
              border: msg.from === "user" ? "none" : "1px solid #ddd" }}>
              {msg.text}
            </div>
          </div>
        ))}
        {isLoading && <div style={styles.loading}>Assistant is thinking...</div>}
        <div ref={chatEndRef} />
      </div>
      <div style={styles.inputArea}>
        <input style={styles.input} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && sendMessage()} placeholder="Ask a legal question..." />
        <button style={styles.sendBtn} onClick={sendMessage}>➤</button>
      </div>
    </div>
  );
}

const styles = {
  container: { maxWidth: "600px", margin: "40px auto", height: "80vh", display: "flex", flexDirection: "column", borderRadius: "12px", boxShadow: "0 4px 15px rgba(0,0,0,0.1)", overflow: "hidden", fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif" },
  header: { background: "#4a90e2", color: "white", padding: "20px", textAlign: "center", fontSize: "1.2rem", fontWeight: "bold" },
  chatBox: { flex: 1, padding: "20px", overflowY: "auto", background: "#f5f7f9" },
  message: { display: "flex", margin: "10px 0" },
  bubble: { padding: "12px 18px", borderRadius: "18px", maxWidth: "75%", fontSize: "15px", lineHeight: "1.5", whiteSpace: "pre-line" },
  inputArea: { display: "flex", padding: "15px", background: "#fff", borderTop: "1px solid #eee" },
  input: { flex: 1, padding: "12px 20px", borderRadius: "25px", border: "1px solid #ddd", outline: "none" },
  sendBtn: { marginLeft: "10px", background: "#4a90e2", color: "white", border: "none", borderRadius: "50%", width: "45px", height: "45px", cursor: "pointer", fontSize: "18px" },
  loading: { fontSize: "13px", color: "#888", textAlign: "left", margin: "5px 0" }
};