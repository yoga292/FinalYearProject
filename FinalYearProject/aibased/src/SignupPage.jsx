/*SignupPage.jsx*/
import React, { useState } from "react";
import "./SignupPage.css";

export default function SignupPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    alert("Account created successfully!");
  };

  return (
    <div className="signup-container">
      <div className="signup-box">
        <h2>Create an account to Get Started</h2>
        <form onSubmit={handleSubmit}>
          {/* Full Name */}
          <div className="input-group">
            <span className="icon">👤</span>
            <input type="text" placeholder="Full Name" required />
          </div>

          {/* Email */}
          <div className="input-group">
            <span className="icon">✉</span>
            <input type="email" placeholder="Email Address" required />
          </div>

          {/* Password */}
          <div className="input-group">
            <span className="icon">🔑</span>
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              required
            />
            <span
              className="toggle"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? "🙈" : "👁"}
            </span>
          </div>

          {/* Confirm Password */}
          <div className="input-group">
            <span className="icon">🔒</span>
            <input
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Confirm Password"
              required
            />
            <span
              className="toggle"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              {showConfirmPassword ? "🙈" : "👁"}
            </span>
          </div>

          {/* Submit Button */}
          <button type="submit" className="signup-btn">
            Create Account
          </button>
        </form>
      </div>
    </div>
  );
}