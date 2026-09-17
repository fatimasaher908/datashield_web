import "./ChangePin.css";
import api from "../api/api";

import { useNavigate } from "react-router-dom";

import logo from "../assets/logo.png";

import {
  FaArrowLeft,
  FaLock,
} from "react-icons/fa";

import { useState } from "react";

function ChangePin() {

  const navigate = useNavigate();

  const [currentPin, setCurrentPin] = useState("");

  const [newPin, setNewPin] = useState("");

  const [confirmPin, setConfirmPin] = useState("");

 const changePin = async (e) => {
  e.preventDefault();

  // Validate PIN length
  if (
    currentPin.length !== 4||
    newPin.length !== 4||
    confirmPin.length !== 4
  ) {
    return alert("PIN must be exactly 4 digits.");
  }

  // Check confirmation
  if (newPin !== confirmPin) {
    return alert("New PIN and Confirm PIN do not match.");
  }

  // Prevent same PIN
  if (currentPin === newPin) {
    return alert("New PIN must be different from the current PIN.");
  }

  try {
    const response = await api.put("/pin/change-pin", {
      oldPin: currentPin,
      newPin: newPin,
    });

    alert(response.data.message);

    navigate("/dashboard");

  } catch (err) {
  console.error("Full Error:", err);

  if (err.response) {
    console.log("Status:", err.response.status);
    console.log("Data:", err.response.data);
  } else {
    console.log("No response:", err.message);
  }

  alert(err.response?.data?.message || "Failed to change PIN.");
}
};

  return (

    <div className="change-page">

      <header className="navbar">

        <div className="left-nav">

          <FaArrowLeft
            className="back"
            onClick={() => navigate("/dashboard")}
          />

          <img
            src={logo}
            className="dashboard-logo"
            alt="logo"
          />

          <div>

            <h2>DATASHIELD</h2>

            <p>
              Secure Mobile Data &amp; Management System
            </p>

          </div>

        </div>

      </header>

      <div className="pin-container">

        <h1>Change PIN</h1>

        <span>
          Update your application security PIN.
        </span>

        <form onSubmit={changePin}>

          <label>Current PIN</label>

          <input
            type="password"
            maxLength="4"
            value={currentPin}
            onChange={(e) =>
              setCurrentPin(e.target.value)
            }
            required
          />

          <label>New PIN</label>

          <input
            type="password"
            maxLength="4"
            value={newPin}
            onChange={(e) =>
              setNewPin(e.target.value)
            }
            required
          />
                    <label>Confirm PIN</label>

          <input
            type="password"
            maxLength="4"
            value={confirmPin}
            onChange={(e) =>
              setConfirmPin(e.target.value)
            }
            required
          />

          <button
            type="submit"
            className="save-btn"
          >
            <FaLock />
            Save Changes
          </button>

        </form>

      </div>

    </div>

  );
}

export default ChangePin;