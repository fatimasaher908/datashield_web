
import React, { useState } from "react";

import PinScreen from "./pinScreen";
import DecryptedFiles from "./DecryptedFiles";


const ProtectedFiles = () => {

    const [pin, setPin] = useState(null);


    const handlePinSubmit = (enteredPin) => {

        // PIN is passed to DecryptedFiles through props
        setPin(enteredPin);
    };


    const handleBack = () => {

        window.history.back();
    };


    // PIN has not been entered yet
    if (!pin) {

        return (
            <PinScreen
                onPinSubmit={handlePinSubmit}
                onBack={handleBack}
            />
        );
    }


    // PIN entered
    return (
        <DecryptedFiles
            pin={pin}
        />
    );
};


export default ProtectedFiles;
