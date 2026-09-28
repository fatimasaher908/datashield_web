import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";

import {
    FaArrowLeft,
    FaFolder,
    FaImage,
    FaFileAlt,
    FaEye,
    FaDownload
} from "react-icons/fa";

import logo from "../assets/logo.png";
import "./DecryptedFiles.css";

import {
    getDEK,
    downloadAndDecryptFile
} from "../services/decryptionService";


const API_URL = "https://localhost:8383";


const DecryptedFiles = () => {

    const navigate = useNavigate();
    const loadStarted = useRef(false);

    // ============================================================
    // STATE
    // ============================================================

    const [files, setFiles] =
        useState([]);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");


    // DEK stays only in browser memory
    const [dek, setDek] =
        useState(null);

const cleanFileName = (fileName) => {
    if (typeof fileName !== "string") {
        return fileName;
    }

    // Only remove "_" when it comes immediately after a file extension
    if (/^(.+)\.([^.]+)_$/.test(fileName)) {
        return fileName.slice(0, -1);
    }

    return fileName;
};

    // ============================================================
    // LOAD FILES + UNWRAP DEK
    // ============================================================
useEffect(() => {

    if (loadStarted.current) {
        return;
    }

    loadStarted.current = true;

    const loadFiles = async () => {

        try {

            setLoading(true);
            setError("");

            // ------------------------------------------------
            // Ask user for PIN ONCE
            // ------------------------------------------------

            const pin = window.prompt(
                "Enter your DataShield PIN to decrypt your files:"
            );

            if (!pin) {
                throw new Error(
                    "PIN is required to decrypt files."
                );
            }

            // ------------------------------------------------
            // Get authenticated user ID
            // ------------------------------------------------

            const response = await fetch(
                `${API_URL}/files`,
                {
                    method: "GET",
                    credentials: "include"
                }
            );

            if (!response.ok) {
                throw new Error(
                    "Could not get files from server."
                );
            }

            const data = await response.json();

           console.log("========================================");
console.log("FILES API DEBUG");
console.log("Full API response:", data);
console.log("Files array:", data.files);

if (data.files) {
    data.files.forEach((file, index) => {
        console.log(`--- FILE ${index} ---`);
        console.log("ID:", file.id);
        console.log("RAW NAME:", file.name);
        console.log("NAME JSON:", JSON.stringify(file.name));
        console.log("NAME LENGTH:", file.name?.length);
        console.log("TYPE:", file.type);
        console.log("LAST CHARACTER:", file.name?.slice(-1));
        console.log(
            "LAST CHARACTER CODE:",
            file.name?.charCodeAt(file.name.length - 1)
        );
    });
}

console.log("========================================");

            if (!data.user_id) {
                throw new Error(
                    "Server did not return user ID."
                );
            }

            // ------------------------------------------------
            // Get DEK
            // ------------------------------------------------

            const userDEK = await getDEK({
                userId: data.user_id,
                pin: pin,
                apiUrl: API_URL
            });

            // Keep DEK in browser memory
            setDek(userDEK);

            // ------------------------------------------------
            // Store files
            // ------------------------------------------------
const filesFromServer = data.files || [];

console.log("BEFORE setFiles:");
filesFromServer.forEach((file, index) => {
    console.log(
        `FILE ${index}:`,
        JSON.stringify(file.name)
    );
});

setFiles(filesFromServer);
            

        } catch (err) {

            console.error(
                "Decrypted files error:",
                err
            );

            setError(
                err.message ||
                "Unable to load files."
            );

        } finally {

            setLoading(false);

        }
    };

    loadFiles();

}, []);


    // ============================================================
    // VIEW
    // ============================================================

    const handleView =
        async (file) => {

            try {

                if (!dek) {

                    alert(
                        "Encryption key is not available."
                    );

                    return;
                }


                // ------------------------------------------------
                // Download encrypted file
                // ------------------------------------------------

                const decryptedBytes =
                    await downloadAndDecryptFile({
                        fileId: file.id,
                        apiUrl: API_URL,
                        dek: dek
                    });


                // ------------------------------------------------
                // Create Blob
                // ------------------------------------------------

                const blob =
                    new Blob(
                        [decryptedBytes],
                        {
                            type:
                                file.type ||
                                "application/octet-stream"
                        }
                    );


                const objectURL =
                    URL.createObjectURL(
                        blob
                    );


                // ------------------------------------------------
                // Open decrypted file
                // ------------------------------------------------

                window.open(
                    objectURL,
                    "_blank"
                );


                // Give browser time to open it
                setTimeout(
                    () => {
                        URL.revokeObjectURL(
                            objectURL
                        );
                    },
                    60000
                );

            } catch (err) {

                console.error(
                    "Decryption error:",
                    err
                );

                alert(
                    `Could not decrypt ${file.name}.\n\n${err.message}`
                );
            }
        };


    // ============================================================
    // DOWNLOAD DECRYPTED FILE
    // ============================================================

    const handleDownload =
        async (file) => {

            try {

                if (!dek) {

                    alert(
                        "Encryption key is not available."
                    );

                    return;
                }
console.log("========================================");
console.log("DOWNLOAD DEBUG");
console.log("File object:", file);
console.log("File name:", file.name);
console.log("File name JSON:", JSON.stringify(file.name));
console.log("File name length:", file.name?.length);
console.log("File type:", file.type);
console.log("========================================");

                const decryptedBytes =
                    await downloadAndDecryptFile({
                        fileId: file.id,
                        apiUrl: API_URL,
                        dek: dek
                    });


                const blob =
                    new Blob(
                        [decryptedBytes],
                        {
                            type:
                                file.type ||
                                "application/octet-stream"
                        }
                    );


                const objectURL =
                    URL.createObjectURL(
                        blob
                    );


                const link =
                    document.createElement(
                        "a"
                    );

                link.href =
                    objectURL;

                link.download =
                    file.name;
  

link.download = file.name;

console.log("link.download AFTER:", link.download);
           
                document.body.appendChild(
                    link
                );

                link.click();

                document.body.removeChild(
                    link
                );


                setTimeout(
                    () => {
                        URL.revokeObjectURL(
                            objectURL
                        );
                    },
                    1000
                );

            } catch (err) {

                console.error(
                    "Download/decryption error:",
                    err
                );

                alert(
                    `Could not decrypt ${file.name}.\n\n${err.message}`
                );
            }
        };


    // ============================================================
    // STATISTICS
    // ============================================================

    const totalFiles =
        files.length;

    const imageFiles =
        files.filter(
            (file) =>
                file.type &&
                file.type.startsWith(
                    "image/"
                )
        ).length;

    const videoFiles =
        files.filter(
            (file) =>
                file.type &&
                file.type.startsWith(
                    "video/"
                )
        ).length;


    // ============================================================
    // UI
    // ============================================================

    return (

        <div className="decrypted-files-page">

            <header className="top-header">

                <div className="header-left">

                    <img
                        src={logo}
                        alt="DataShield Logo"
                        className="logo"
                    />

                    <h2>
                        DataShield
                    </h2>

                </div>

            </header>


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

                        <h1>
                            Decrypted Files
                        </h1>

                        <p>
                            View your protected files
                        </p>

                    </div>

                </div>


                <div className="stats-container">

                    <div className="stat-card">

                        <FaFolder />

                        <div>

                            <h3>
                                {totalFiles}
                            </h3>

                            <p>
                                Total Files
                            </p>

                        </div>

                    </div>


                    <div className="stat-card">

                        <FaImage />

                        <div>

                            <h3>
                                {imageFiles}
                            </h3>

                            <p>
                                Images
                            </p>

                        </div>

                    </div>


                    <div className="stat-card">

                        <FaFileAlt />

                        <div>

                            <h3>
                                {videoFiles}
                            </h3>

                            <p>
                                Videos
                            </p>

                        </div>

                    </div>

                </div>


                {loading && (

                    <div className="files-message">

                        Loading encrypted files
                        and preparing decryption...

                    </div>

                )}


                {!loading && error && (

                    <div className="files-message">

                        {error}

                    </div>

                )}


                {!loading &&
                 !error && (

                    <div className="files-section">

                        <h2>
                            My Files
                        </h2>


                        {files.length === 0 ? (

                            <div className="files-message">

                                No files found.

                            </div>

                        ) : (

                            <div className="files-list">

                                {files.map(
                                    (file) => (

                                    <div
                                        className="file-row"
                                        key={file.id}
                                    >

                                        <div className="file-icon">

                                            {file.type &&
                                             file.type.startsWith(
                                                "image/"
                                             ) ? (

                                                <FaImage />

                                            ) : (

                                                <FaFileAlt />

                                            )}

                                        </div>


                                        <div className="file-info">

                                            <h3>
                                                {file.name}
                                            </h3>

                                            <p>
                                                {file.type}
                                            </p>

                                        </div>


                                        <div className="file-actions">

                                            <button
                                                onClick={() =>
                                                    handleView(
                                                        file
                                                    )
                                                }
                                                title="View"
                                            >

                                                <FaEye />

                                            </button>


                                            <button
                                                onClick={() =>
                                                    handleDownload(
                                                        file
                                                    )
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