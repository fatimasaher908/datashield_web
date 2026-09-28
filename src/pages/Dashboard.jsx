import "./Dashboard.css";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import { useState, useEffect } from "react";

import logo from "../assets/logo.png";

import {
  FaBell,
  FaUser,
  FaKey,
  FaLock,
  FaExclamationTriangle,
  FaUnlock,
  FaFileAlt,
} from "react-icons/fa";
import ChangePin from "./ChangePin";



function Dashboard() {
   const [userId, setUserId] = useState("");
    const [rotationCount, setRotationCount] = useState(0);
    const [isRevoked, setIsRevoked] = useState(false);

// ============================================================
// MARK DEVICE AS LOST
// ============================================================
const handleMarkDeviceLost = async () => {
    try {
        const response = await fetch(
            "https://localhost:8383/key/revoke-key",
            {
                method: "PUT",
                credentials: "include",
            }
        );

        console.log("Revoke status:", response.status);

        if (!response.ok) {
            const errorText = await response.text();
            console.error("Backend error:", errorText);
            throw new Error("Failed to mark device as lost");
        }

        // Don't assume the response is JSON
        const text = await response.text();
        console.log("Revoke response:", text);

        // Update UI immediately
        setIsRevoked(true);

        alert("Device has been marked as lost.");

    } catch (error) {
        console.error("Mark device as lost error:", error);
        alert("Unable to mark device as lost.");
    }
};


const handleRestoreDevice = async () => {
    try {
        const response = await fetch(
            "https://localhost:8383/key/restore-key",
            {
                method: "PUT",
                credentials: "include",
            }
        );

        console.log("Restore status:", response.status);

        if (!response.ok) {
            const errorText = await response.text();
            console.error("Backend error:", errorText);
            throw new Error("Failed to restore device access");
        }

        const text = await response.text();
        console.log("Restore response:", text);

        // Update UI immediately
        setIsRevoked(false);

        alert("Device access has been restored.");

    } catch (error) {
        console.error("Restore device error:", error);
        alert("Unable to restore device access.");
    }
};


    useEffect(() => {

        const user_id = localStorage.getItem("user_id");
           setUserId(user_id || "");

        const fetchKeyStatus = async () => {

            try {

            const rotationResponse = await api.get(
            "/key/rotation"
            );
                console.log(rotationResponse.data.rotation_count);

                setRotationCount(
                    rotationResponse.data.rotation_count
                );


                const revokeResponse = await api.get(
                    "/key/revoked"
                );

                setIsRevoked(
                    revokeResponse.data.is_revoked
                );


            } catch(error) {

                console.log(error);

            }

        };


        fetchKeyStatus();

    }, []);
  const navigate = useNavigate();

  return (
    <div className="dashboard">

      {/* ================= HEADER ================= */}

      <header className="navbar">
        

          //



        <div className="logo">

          <img
            src={logo}
            alt="DataShield"
            className="dashboard-logo"
          />

          <div className="logo-text">
            <h2>DATASHIELD</h2>

            <p>
              Secure Mobile Data &amp; Management System
            </p>
          </div>

        </div>

        <div className="navbar-right">
          <div className="divider"></div>

  
          <button style={{ marginRight: "10px",backgroundColor:"AccentColor", color: "white", border: "none", padding: "10px 20px", borderRadius: "5px", cursor: "pointer" }}
            className="logout-button"
            onClick={() => {
              api.post("/auth/logout/web").then(() => {
                navigate("/login");
              });
            }}
          >
            Logout
          </button>

        </div>

      </header>

      {/* ================= DASHBOARD CARDS ================= */}

      <div className="container">

  {/* Encryption Key */}

<div className="card blue">

    <div className="icon-box">
        <FaKey />
    </div>

    <h2>Encryption Key Status</h2>


    <div className="key-box">

        <p>
            🔄 Key Rotations:
            <strong>{rotationCount}</strong>
        </p>


        <p>
            🔐 Status:
            <strong className={isRevoked ? "revoked" : "active"}>
                {isRevoked ? "Revoked" : "Active"}
            </strong>
        </p>

    </div>

</div>

        {/* Change PIN */}

        <div
          className="card pink"
          onClick={ 
           () => navigate("/change-pin")
          
          }
        >

          <div className="icon-box">
            <FaLock />
          </div>

          <h2>Change PIN</h2>

          <p>
            Update your 6-digit application PIN securely through the server.
          </p>

        </div>

        {/* Mark Device as Lost */}

{/* ============================================================
    DEVICE STATUS ACTION
============================================================ */}

{!isRevoked ? (

    // ========================================================
    // CARD 1: MARK DEVICE AS LOST
    // Shown when the device is currently active
    // ========================================================

    <div
        className="card red"
        onClick={() => handleMarkDeviceLost()}
    >

        <div className="icon-box">
            <FaExclamationTriangle />
        </div>

        <div className="lost-device-text">

            <h2>Mark Device as Lost</h2>

            <p>
                Disable access from the lost mobile device
                to protect your encrypted data.
            </p>

        </div>

    </div>

) : (

    // ========================================================
    // CARD 2: RESTORE DEVICE ACCESS
    // Shown when the device has already been marked lost
    // ========================================================

    <div
        className="card green"
        onClick={() => handleRestoreDevice()}
    >

        <div className="icon-box">
            <FaUnlock />
        </div>

        <div className="lost-device-text">

            <h2>Restore Device Access</h2>

            <p>
                Restore access to the mobile device and
                allow it to access your protected data again.
            </p>

        </div>

    </div>

)}


        {/* <div 
          className="card red"
          onClick={()=>{}
          
          }
        >

          <div className="icon-box">
            <FaExclamationTriangle />
          </div>
            
          <div className="lost-device-text">
            <h2>Mark Device as Lost</h2>

          <p>
            Disable access from the lost mobile device to protect your encrypted data.
          </p>
          </div>
          

        </div> */}

        {/* Decrypted Files */}

        <div
          className="card cyan"
          onClick={() => navigate("/files")}
        >

          <div className="icon-box">
            <FaFileAlt />
          </div>

          <h2>Decrypted Files</h2>

          <p>
            View and download files securely restored from the server.
          </p>

        </div>

      </div>


    </div>
  );
}

export default Dashboard;