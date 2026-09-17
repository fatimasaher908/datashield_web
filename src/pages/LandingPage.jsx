import "../App.css";
import { useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";

function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="landing">
      <img
        src={logo}
        alt="DataShield Logo"
        className="landing-logo"
      />

      <h1 className="landing-title">
        DATASHIELD
      </h1>

      <p className="landing-subtitle">
        Secure Mobile Data &amp; Management System
      </p>

      <div className="encryption">
        🔒 End-to-End Encryption
      </div>

      <button
        className="start-btn"
        onClick={() => navigate("/login")}
      >
        Get Started
      </button>
    </div>
  );
}

export default LandingPage;