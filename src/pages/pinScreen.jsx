
import React, { useState } from "react";
import {
    FaArrowLeft,
    FaLock,
    FaShieldAlt,
    FaBackspace
} from "react-icons/fa";

import logo from "../assets/logo.png";
import "./PinScreen.css";


const PinScreen = ({ onPinSubmit, onBack }) => {

    const [pin, setPin] = useState("");
    const [error, setError] = useState("");

    const handleDigit = (digit) => {

        setError("");

        // Maximum 6 digits
        if (pin.length >= 4) {
            return;
        }

        setPin((previous) => previous + digit);
    };


    const handleBackspace = () => {

        setError("");

        setPin((previous) =>
            previous.slice(0, -1)
        );
    };


    const handleSubmit = (event) => {

        event.preventDefault();

        if (!pin) {

            setError(
                "Please enter your PIN."
            );

            return;
        }

        if (!/^\d+$/.test(pin)) {

            setError(
                "PIN must contain numbers only."
            );

            return;
        }

        // Pass PIN to parent
        onPinSubmit(pin);
    };


    return (
        <div className="pin-page">

            <div className="pin-card">

                {/* LOGO */}

                <div className="pin-logo">

                    <img
                        src={logo}
                        alt="DataShield Logo"
                    />

                </div>


                {/* ICON */}

                <div className="pin-icon">

                    <FaShieldAlt />

                </div>


                {/* TITLE */}

                <h1>
                    Protected Files
                </h1>


                <p className="pin-description">

                    Enter your DataShield PIN
                    to access your protected photos
                    and videos.

                </p>


                {/* PIN DOTS */}

                <div className="pin-dots">

                    {[0, 1, 2, 3].map(
                        (index) => (

                            <span
                                key={index}
                                className={
                                    index < pin.length
                                        ? "pin-dot filled"
                                        : "pin-dot"
                                }
                            />

                        )
                    )}

                </div>


                {/* PIN INPUT */}

                <form
                    onSubmit={handleSubmit}
                    className="pin-form"
                >

                    <input
                        type="password"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={4}
                        value={pin}
                        onChange={(event) => {

                            const value =
                                event.target.value;

                            if (
                                /^\d*$/.test(value)
                            ) {

                                setError("");
                                setPin(value);

                            }

                        }}
                        placeholder="Enter PIN"
                        autoFocus
                    />


                    {error && (

                        <div className="pin-error">
                            {error}
                        </div>

                    )}


                    <button
                        type="submit"
                        className="pin-unlock-button"
                        disabled={!pin}
                    >

                        <FaLock />

                        Unlock Files

                    </button>

                </form>


                {/* NUMERIC KEYPAD */}

                <div className="pin-keypad">

                    {[1, 2, 3, 4, 5, 6, 7, 8, 9]
                        .map((number) => (

                            <button
                                key={number}
                                type="button"
                                onClick={() =>
                                    handleDigit(
                                        String(number)
                                    )
                                }
                            >
                                {number}
                            </button>

                        ))}


                    <button
                        type="button"
                        className="empty-key"
                        disabled
                    />


                    <button
                        type="button"
                        onClick={() =>
                            handleDigit("0")
                        }
                    >
                        0
                    </button>


                    <button
                        type="button"
                        className="backspace-key"
                        onClick={handleBackspace}
                    >

                        <FaBackspace />

                    </button>

                </div>


                {/* SECURITY MESSAGE */}

                <div className="pin-security">

                    <FaShieldAlt />

                    <span>
                        Your PIN is used to unlock
                        your encryption key.
                    </span>

                </div>


                {/* BACK */}

                <button
                    type="button"
                    className="pin-back-button"
                    onClick={onBack}
                >

                    <FaArrowLeft />

                    Back to Dashboard

                </button>

            </div>

        </div>
    );
};


export default PinScreen;

