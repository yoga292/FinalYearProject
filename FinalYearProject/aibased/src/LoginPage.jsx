//LoginPage.jsx                                                                           import React from "react";
import { Link, useNavigate } from "react-router-dom";
import "./LoginPage.css";

export default function LoginPage() {
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    // ✅ You can add authentication logic here
    navigate("/dashboard"); // Redirect after login
  };

  return (
    <div className="container">
      {/* Left Side */}
      <div className="left">
        <img
          src="/chatbot.png" // place image inside "public/chatbot.png"
          alt="Chatbot illustration"
          className="illustration"
        />
      </div>

      {/* Right Side */}
      <div className="right">
        <h1>Welcome</h1>
        <p className="subtitle">please enter details</p>

        <form className="login-form" onSubmit={handleSubmit}>
          <label>Email address</label>
          <input type="email" placeholder="Enter your email" required />

          <label>Password</label>
          <input type="password" placeholder="Enter your password" required />

          <div className="options">
            <a href="/" className="forgot">
              Forget Password
            </a>
          </div>

          <button type="submit" className="signin-btn">
            Log in
          </button>

          <button type="button" className="google-btn">
            <img
              src="https://www.svgrepo.com/show/355037/google.svg"
              alt="Google"
            />
            Sign in with Google
          </button>
        </form>

        <p className="signup-text">
          Don’t have an account ? <Link to="/signup">Sign up</Link>
        </p>
      </div>
    </div>
  );
}