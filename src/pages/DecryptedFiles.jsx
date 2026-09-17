
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    FaArrowLeft,
    FaBell,
    FaUser,
    FaFolder,
    FaImage,
    FaFileAlt,
    FaEye,
    FaDownload
} from "react-icons/fa";

import logo from "../assets/logo.png";
import "./DecryptedFiles.css";


const API_URL = "https://localhost:8383";


const DecryptedFiles = () => {

    const navigate = useNavigate();

    // ============================================================
    // MODIFIED 1: Added state for files received from Node.js
    // ============================================================
    // Before:
    // The files were hardcoded directly in the JSX.
    //
    // Now:
    // We keep the files received from the backend in "files".
    const [files, setFiles] = useState([]);

    // MODIFIED: Added loading state
    const [loading, setLoading] = useState(true);

    // MODIFIED: Added error state
    const [error, setError] = useState("");


    // ============================================================
    // MODIFIED 2: Request files from Node.js when page opens
    // ============================================================
    useEffect(() => {

        const getFiles = async () => {

            try {

                setLoading(true);
                setError("");

                const response = await fetch(`${API_URL}/files`, {
                    method: "GET",

                    // IMPORTANT:
                    // Your web login uses a JWT cookie.
                    // This tells the browser to send that cookie
                    // with the request.
                    credentials: "include"
                });


                if (!response.ok) {
                    throw new Error("Could not get files from server");
                }


                const data = await response.json();


                // MODIFIED:
                // Store the files returned by Node.js.
                setFiles(data.files || []);

            } catch (err) {

                console.error("Error getting files:", err);

                setError("Unable to load files from server.");

            } finally {

                setLoading(false);
            }
        };


        getFiles();

    }, []);


    // ============================================================
    // MODIFIED 3: Open/view a file
    // ============================================================
    const handleView = (file) => {

        // The backend endpoint for a particular file is:
        //
        // GET /files/photo1
        // GET /files/photo2
        // GET /files/video1

        const fileURL = `${API_URL}/files/${file.id}`;

        window.open(fileURL, "_blank");
    };


    // ============================================================
    // MODIFIED 4: Download a file
    // ============================================================
    const handleDownload = (file) => {

        const fileURL = `${API_URL}/files/${file.id}`;

        const link = document.createElement("a");

        link.href = fileURL;
        link.download = file.name;

        document.body.appendChild(link);

        link.click();

        document.body.removeChild(link);
    };


    // ============================================================
    // MODIFIED 5: Calculate statistics from actual files
    // ============================================================

    const totalFiles = files.length;

    const imageFiles = files.filter(
        (file) => file.type && file.type.startsWith("image/")
    ).length;

    const videoFiles = files.filter(
        (file) => file.type && file.type.startsWith("video/")
    ).length;


    return (
        <div className="decrypted-files-page">

            {/* ====================================================
                HEADER
            ==================================================== */}

            <header className="top-header">

                <div className="header-left">

                    <img
                        src={logo}
                        alt="DataShield Logo"
                        className="logo"
                    />

                    <h2>DataShield</h2>

                </div>
            </header>


            {/* ====================================================
                MAIN CONTENT
            ==================================================== */}

            <main className="decrypted-files-container">

                <button
                    className="back-button"
                    onClick={() => navigate(-1)}
                >
                    <FaArrowLeft />
                    Back
                </button>


                <div className="page-heading">

                    <div>
                        <h1>Decrypted Files</h1>

                        <p>
                            View your protected files
                        </p>
                    </div>

                </div>


                {/* =================================================
                    MODIFIED 6: Statistics now use backend files
                ================================================= */}

                <div className="stats-container">

                    <div className="stat-card">

                        <FaFolder />

                        <div>
                            <h3>{totalFiles}</h3>
                            <p>Total Files</p>
                        </div>

                    </div>


                    <div className="stat-card">

                        <FaImage />

                        <div>
                            <h3>{imageFiles}</h3>
                            <p>Images</p>
                        </div>

                    </div>


                    <div className="stat-card">

                        <FaFileAlt />

                        <div>
                            <h3>{videoFiles}</h3>
                            <p>Videos</p>
                        </div>

                    </div>

                </div>


                {/* =================================================
                    MODIFIED 7: Loading message
                ================================================= */}

                {loading && (
                    <div className="files-message">
                        Loading files...
                    </div>
                )}


                {/* =================================================
                    MODIFIED 8: Error message
                ================================================= */}

                {!loading && error && (
                    <div className="files-message">
                        {error}
                    </div>
                )}


                {/* =================================================
                    MODIFIED 9: Display actual files from backend
                ================================================= */}

                {!loading && !error && (

                    <div className="files-section">

                        <h2>My Files</h2>


                        {files.length === 0 ? (

                            <div className="files-message">
                                No files found.
                            </div>

                        ) : (

                            <div className="files-list">

                                {files.map((file) => (

                                    <div
                                        className="file-row"
                                        key={file.id}
                                    >

                                        {/* File icon */}

                                        <div className="file-icon">

                                            {file.type &&
                                            file.type.startsWith("image/") ? (
                                                <FaImage />
                                            ) : (
                                                <FaFileAlt />
                                            )}

                                        </div>


                                        {/* File information */}

                                        <div className="file-info">

                                            <h3>
                                                {file.name}
                                            </h3>

                                            <p>
                                                {file.type}
                                            </p>

                                        </div>


                                        {/* Actions */}

                                        <div className="file-actions">

                                            <button
                                                onClick={() =>
                                                    handleView(file)
                                                }
                                                title="View"
                                            >
                                                <FaEye />
                                            </button>


                                            <button
                                                onClick={() =>
                                                    handleDownload(file)
                                                }
                                                title="Download"
                                            >
                                                <FaDownload />
                                            </button>

                                        </div>

                                    </div>

                                ))}

                            </div>

                        )}

                    </div>

                )}

            </main>

        </div>
    );
};


export default DecryptedFiles;
