import React, { useState } from "react";
import { getDEK } from "../services/decryptionService";

export default function DekTest() {
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const testEncryptedFile = async (file) => {
    setStatus("");
    setError("");

    try {
      console.log("=================================");
      console.log("DATASHIELD FILE DECRYPTION TEST");
      console.log("=================================");

      console.log("File name:", file.name);
      console.log("File size:", file.size);
      console.log("File type:", file.type);

      // ============================================================
      // READ FILE
      // ============================================================

      const arrayBuffer = await file.arrayBuffer();
      const bytes = new Uint8Array(arrayBuffer);

      console.log("Actual byte length:", bytes.length);

      // ============================================================
      // CHECK DS01 HEADER
      // ============================================================

      const header = new TextDecoder().decode(
        bytes.slice(0, 4)
      );

      console.log("Header:", header);

      if (header !== "DS01") {
        throw new Error(
          `Invalid DataShield header. Expected DS01 but received "${header}".`
        );
      }

      console.log("DS01 HEADER: PASS");

      // ============================================================
      // EXTRACT IV
      // ============================================================

      const iv = bytes.slice(4, 16);

      console.log("IV length:", iv.length);

      console.log(
        "IV HEX:",
        Array.from(iv)
          .map((b) => b.toString(16).padStart(2, "0"))
          .join("")
      );

      if (iv.length !== 12) {
        throw new Error(
          `Invalid IV length. Expected 12 bytes but got ${iv.length}.`
        );
      }

      console.log("IV LENGTH: PASS");

      // ============================================================
      // EXTRACT CIPHERTEXT + TAG
      // ============================================================

      const ciphertextAndTag = bytes.slice(16);

      console.log(
        "Ciphertext + tag length:",
        ciphertextAndTag.length
      );

      if (ciphertextAndTag.length < 16) {
        throw new Error(
          "Encrypted data is too short to contain a GCM authentication tag."
        );
      }

      console.log("CIPHERTEXT/TAG: PRESENT");

      // ============================================================
      // GET THE ALREADY-CONFIRMED DEK
      // ============================================================

      const dek = await getDEK({
        userId: "27",
        pin: "1234",
        apiUrl: "https://localhost:8383",
      });

      if (!dek) {
        throw new Error("DEK retrieval failed.");
      }

      console.log("DEK retrieved.");
      console.log("DEK algorithm:", dek.algorithm.name);
      console.log("DEK length:", dek.algorithm.length);
      console.log("DEK usages:", dek.usages);

      // ============================================================
      // AES-GCM DECRYPTION
      // ============================================================

      console.log("Attempting AES-GCM decryption...");

console.log("========== CRYPTO INPUT DEBUG ==========");

console.log("Total file bytes:", bytes.length);

console.log(
  "Header bytes:",
  Array.from(bytes.slice(0, 4))
    .map(b => b.toString(16).padStart(2, "0"))
    .join(" ")
);

console.log(
  "Header text:",
  new TextDecoder().decode(bytes.slice(0, 4))
);

console.log("IV length:", iv.length);

console.log(
  "IV:",
  Array.from(iv)
    .map(b => b.toString(16).padStart(2, "0"))
    .join(" ")
);

console.log(
  "Encrypted payload length:",
  ciphertextAndTag.length
);

console.log(
  "Last 16 bytes:",
  Array.from(
    ciphertextAndTag.slice(-16)
  )
    .map(b => b.toString(16).padStart(2, "0"))
    .join(" ")
);

console.log(
  "DEK algorithm:",
  dek.algorithm.name
);

console.log(
  "DEK length:",
  dek.algorithm.length
);

console.log(
  "DEK usages:",
  dek.usages
);

console.log("========================================");
console.log("Attempting AES-GCM decryption...");

let decryptedBuffer;

try {

  decryptedBuffer = await crypto.subtle.decrypt(
    {
      name: "AES-GCM",
      iv: iv,
      tagLength: 128,
    },
    dek,
    ciphertextAndTag
  );

} catch (cryptoError) {

  console.error("========== AES-GCM FAILED ==========");

  console.error("Error name:", cryptoError.name);
  console.error("Error message:", cryptoError.message);
  console.error("Error:", cryptoError);

  console.error(
    "IV bytes:",
    Array.from(iv)
  );

  console.error(
    "Encrypted payload bytes:",
    ciphertextAndTag.length
  );

  console.error(
    "==================================="
  );

  throw cryptoError;
}

      const decryptedBytes = new Uint8Array(
        decryptedBuffer
      );

      console.log("=================================");
      console.log("AES-GCM DECRYPTION SUCCESS");
      console.log("=================================");

      console.log(
        "Decrypted size:",
        decryptedBytes.length,
        "bytes"
      );

      // ============================================================
      // CHECK FILE SIGNATURE
      // ============================================================

      const signature = Array.from(
        decryptedBytes.slice(0, 16)
      )
        .map((b) => b.toString(16).padStart(2, "0"))
        .join(" ");

      console.log("Decrypted first 16 bytes:");
      console.log(signature);

      // JPG starts with:
      // FF D8 FF

      if (
        decryptedBytes[0] === 0xff &&
        decryptedBytes[1] === 0xd8 &&
        decryptedBytes[2] === 0xff
      ) {
        console.log("FILE TYPE: JPEG");
      }

      // PNG starts with:
      // 89 50 4E 47

      else if (
        decryptedBytes[0] === 0x89 &&
        decryptedBytes[1] === 0x50 &&
        decryptedBytes[2] === 0x4e &&
        decryptedBytes[3] === 0x47
      ) {
        console.log("FILE TYPE: PNG");
      }

      // MP4 usually contains ftyp around byte 4

      else if (
        decryptedBytes[4] === 0x66 &&
        decryptedBytes[5] === 0x74 &&
        decryptedBytes[6] === 0x79 &&
        decryptedBytes[7] === 0x70
      ) {
        console.log("FILE TYPE: MP4");
      }

      else {
        console.log(
          "FILE TYPE: UNKNOWN"
        );
      }

      // ============================================================
      // CREATE DOWNLOADABLE DECRYPTED FILE
      // ============================================================

      const blob = new Blob(
        [decryptedBytes],
        {
          type: file.name.endsWith(".mp4")
            ? "video/mp4"
            : "image/jpeg",
        }
      );

      const url = URL.createObjectURL(blob);

      const a = document.createElement("a");

      a.href = url;

      a.download = file.name.replace(
        ".dsenc",
        ""
      );

      a.click();

      URL.revokeObjectURL(url);

      console.log("Decrypted file download triggered.");

      setStatus(
        "SUCCESS: DS01 parsed and AES-GCM decryption succeeded."
      );

    } catch (err) {

      console.error("=================================");
      console.error("FILE DECRYPTION FAILED");
      console.error("=================================");

      console.error(err);

      setError(
        err.message || String(err)
      );

      setStatus("");
    }
  };

  return (
    <div
      style={{
        padding: "30px",
        maxWidth: "700px",
        margin: "0 auto",
      }}
    >

      <h2>
        DataShield Encrypted File Test
      </h2>

      <p>
        Select one <code>.dsenc</code> file copied
        from the Android phone.
      </p>

      <input
        type="file"
        accept=".dsenc"
        onChange={(e) => {

          const file = e.target.files?.[0];

          if (file) {
            testEncryptedFile(file);
          }

        }}
      />

      {status && (
        <div
          style={{
            marginTop: "20px",
            padding: "15px",
            background: "#e8f5e9",
          }}
        >
          {status}
        </div>
      )}

      {error && (
        <div
          style={{
            marginTop: "20px",
            padding: "15px",
            background: "#ffebee",
            color: "#c62828",
          }}
        >
          {error}
        </div>
      )}

    </div>
  );
}