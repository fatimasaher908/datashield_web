import "./Login.css";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/api";

import {
  FaUserCircle,
  FaEnvelope,
  FaLock,
  FaEye,
} from "react-icons/fa";

import logo from "../assets/logo.png";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // const handleLogin = (e) => {
  //   e.preventDefault();

  //   // ============================================
  //   // Firebase Authentication will be added later.
  //   // ============================================

  //   navigate("/dashboard");
  // };
  const handleLogin = async (e) => {
  e.preventDefault();

  try {
    const response = await api.post("/auth/login/web", {
      email,
      password,
    });

    console.log(response.data);

    navigate("/dashboard");
  } catch (err) {
  console.log("Full error:", err);

  if (err.response) {
    console.log("Status:", err.response.status);
    console.log("Response:", err.response.data);
  } else if (err.request) {
    console.log("No response received:", err.request);
  } else {
    console.log("Error:", err.message);
  }

  alert(err.response?.data?.message || err.message);
}
};

  return (
    <div className="login-page">

      <div className="login-container">

        {/* ================= LEFT PANEL ================= */}

        <div className="left-panel">

          <img
            src={logo}
            alt="DataShield"
            className="big-logo"
          />

          <h1>DATASHIELD</h1>

          <p className="system-line">
            Secure Mobile Data &amp; Management System
          </p>

        </div>

        {/* ================= RIGHT PANEL ================= */}

        <div className="right-panel">

          <form onSubmit={handleLogin}>

            <div className="login-header">

              <FaUserCircle className="user-icon" />

              <div>

                <h2>User Login</h2>

                <span>
                  Welcome back! Sign in with your app account.
                </span>

              </div>

            </div>

            {/* Email */}

            <label>Email Address</label>

            <div className="input-box">

              <FaEnvelope className="input-icon" />

              <input
                type="email"
                placeholder="Enter email address"
                value={email}
                onChange={(e) =>
                  setEmail(e.target.value)
                }
                required
              />

            </div>

            {/* Password */}

            <label>Password</label>

            <div className="input-box">

              <FaLock className="input-icon" />

              <input
                type="password"
                placeholder="Enter password"
                value={password}
                onChange={(e) =>
                  setPassword(e.target.value)
                }
                required
              />

              <FaEye className="eye-icon" />

            </div>

            <div className="forgot-password">
              Forgot Password?
            </div>

            <button
              type="submit"
              className="login-btn"
            >
              Sign In
            </button>

            <div className="signup-text">

              New here?

              <Link to="/">
                Sign up in the mobile app.
              </Link>

            </div>

          </form>

        </div>

      </div>

    </div>
  );
}

export default Login;