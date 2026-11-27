// ============================================================
// DataShield Web Decryption Service
// ============================================================
//
// MATCHES ANDROID DecryptionEngine
//
// Crypto flow:
//
// PIN
//  ↓
// PBKDF2-HMAC-SHA256
//  ↓
// KEK (AES-256-KW)
//  ↓
// AES-KW unwrap
//  ↓
// DEK (AES-256)
//  ↓
// AES-GCM
//  ↓
// Original media
//
// DS01 file format:
//
// [4 bytes]   DS01
// [12 bytes]  IV
// [remaining] Ciphertext + 16-byte GCM tag
//
// Android:
//
// HEADER_SIZE = 4
// IV_SIZE     = 12
// TAG_SIZE    = 16
//
// Cipher:
//
// AES/GCM/NoPadding
// GCM authentication tag = 128 bits
// ============================================================


// ============================================================
// BASE64 → Uint8Array
// ============================================================

function base64ToBytes(base64) {
    if (!base64) {
        throw new Error("base64ToBytes: Empty Base64 value");
    }

    try {
        const binary = window.atob(base64);
        const bytes = new Uint8Array(binary.length);

        for (let i = 0; i < binary.length; i++) {
            bytes[i] = binary.charCodeAt(i);
        }

        return bytes;
    } catch (error) {
        throw error;
    }
}


// ============================================================
// PIN → KEK
// ============================================================
//
// Matches Flutter:
//
// PBKDF2-HMAC-SHA256
// 100,000 iterations
// 32-byte key
//
// The resulting key is used as AES-KW KEK.
// ============================================================

async function deriveKEK(pin, kekSalt) {
    if (!pin) {
        throw new Error("PIN is empty");
    }

    if (!kekSalt) {
        throw new Error("KEK salt is missing");
    }

    const salt =
        kekSalt instanceof Uint8Array
            ? kekSalt
            : new Uint8Array(kekSalt);

    const encoder = new TextEncoder();
    const pinBytes = encoder.encode(pin);

    // ----------------------------------------------------------
    // Import PIN
    // ----------------------------------------------------------

    const passwordKey = await crypto.subtle.importKey(
        "raw",
        pinBytes,
        {
            name: "PBKDF2"
        },
        false,
        [
            "deriveKey"
        ]
    );

    // ----------------------------------------------------------
    // PBKDF2 → AES-KW KEK
    // ----------------------------------------------------------

    const kek = await crypto.subtle.deriveKey(
        {
            name: "PBKDF2",
            salt: salt,
            iterations: 100000,
            hash: "SHA-256"
        },
        passwordKey,
        {
            name: "AES-KW",
            length: 256
        },
        false,
        [
            "unwrapKey"
        ]
    );

    return kek;
}


// ============================================================
// AES-KW → DEK
// ============================================================
//
// encryptedKey = wrapped 256-bit DEK
//
// Android eventually uses:
//
// SecretKeySpec(
//     keyBytes,
//     "AES"
// )
//
// Therefore the resulting web CryptoKey must be:
// AES-GCM / 256-bit
// ============================================================

async function unwrapDEK(encryptedKey, kek) {
    if (!encryptedKey) {
        throw new Error("Encrypted key is missing");
    }

    const wrappedKey =
        encryptedKey instanceof Uint8Array
            ? encryptedKey
            : new Uint8Array(encryptedKey);

    try {
        const dek = await crypto.subtle.unwrapKey(
            "raw",
            wrappedKey,
            kek,
            {
                name: "AES-KW"
            },
            {
                name: "AES-GCM",
                length: 256
            },
            false,
            [
                "decrypt"
            ]
        );

        return dek;

    } catch (error) {
        throw error;
    }
}


// ============================================================
// GET DEK FROM NODE SERVER
// ============================================================

export async function getDEK({ userId, pin, apiUrl }) {
    if (!userId) {
        throw new Error("User ID is missing");
    }

    if (!pin) {
        throw new Error("PIN is missing");
    }

    const url = `${apiUrl}/key/web/${encodeURIComponent(userId)}`;

    // ----------------------------------------------------------
    // Request wrapped DEK
    // ----------------------------------------------------------

    const response = await fetch(url, {
        method: "GET",
        credentials: "include"
    });

    if (!response.ok) {
        throw new Error(`Key request failed: ${response.status}`);
    }

    // ----------------------------------------------------------
    // Parse JSON
    // ----------------------------------------------------------

    const data = await response.json();

    // ----------------------------------------------------------
    // Validate response
    // ----------------------------------------------------------

    if (!data.encrypted_key || !data.kek_salt) {
        throw new Error("Server response is missing encrypted_key or kek_salt");
    }

    // ----------------------------------------------------------
    // Base64 → bytes
    // ----------------------------------------------------------

    const encryptedKey = base64ToBytes(data.encrypted_key);
    const kekSalt = base64ToBytes(data.kek_salt);

    // ----------------------------------------------------------
    // PIN → KEK
    // ----------------------------------------------------------

    const kek = await deriveKEK(pin, kekSalt);

    // ----------------------------------------------------------
    // AES-KW → DEK
    // ----------------------------------------------------------

    const dek = await unwrapDEK(encryptedKey, kek);

    return dek;
}


// ============================================================
// DS01 → DECRYPTED BYTES
// ============================================================
//
// EXACTLY MATCHES ANDROID:
//
// val header = encryptedData.copyOfRange(0, 4)
// val iv = encryptedData.copyOfRange(4, 16)
// val cipherText = encryptedData.copyOfRange(16, end)
// cipher.doFinal(cipherText)
//
// ============================================================

export async function decryptDS01(encryptedBytes, dek) {
    const bytes =
        encryptedBytes instanceof Uint8Array
            ? encryptedBytes
            : new Uint8Array(encryptedBytes);

    if (!dek) {
        throw new Error("DS01 DEBUG: DEK is missing");
    }

    const HEADER_SIZE = 4;
    const IV_SIZE = 12;
    const TAG_SIZE = 16;
    const MIN_ENCRYPTED_SIZE = HEADER_SIZE + IV_SIZE + TAG_SIZE;

    if (bytes.length < MIN_ENCRYPTED_SIZE) {
        throw new Error(`Encrypted file is too small: ${bytes.length} bytes`);
    }

    const headerBytes = bytes.slice(0, HEADER_SIZE);
    const header = new TextDecoder().decode(headerBytes);

    if (header !== "DS01") {
        throw new Error("Invalid DataShield file header");
    }

    const iv = bytes.slice(HEADER_SIZE, HEADER_SIZE + IV_SIZE);

    if (iv.length !== IV_SIZE) {
        throw new Error(`Invalid IV size: ${iv.length}`);
    }

    const ciphertextAndTag = bytes.slice(HEADER_SIZE + IV_SIZE);

    if (ciphertextAndTag.length < TAG_SIZE) {
        throw new Error("Ciphertext is too small to contain GCM tag");
    }

    try {
        const decrypted = await crypto.subtle.decrypt(
            {
                name: "AES-GCM",
                iv: iv,
                tagLength: 128
            },
            dek,
            ciphertextAndTag
        );

        return new Uint8Array(decrypted);

    } catch (error) {
        throw error;
    }
}


// ============================================================
// DOWNLOAD ENCRYPTED FILE FROM NODE
// ============================================================

export async function downloadAndDecryptFile({ fileId, apiUrl, dek }) {
    const url = `${apiUrl}/files/${encodeURIComponent(fileId)}`;

    const response = await fetch(url, {
        method: "GET",
        credentials: "include"
    });

    if (!response.ok) {
        throw new Error(`File request failed: ${response.status}`);
    }

    const encryptedBytes = await response.arrayBuffer();
    const bytes = new Uint8Array(encryptedBytes);

    const header = new TextDecoder().decode(bytes.slice(0, 4));

    if (header !== "DS01") {
        throw new Error(`Invalid DataShield file received: header=${header}`);
    }

    const decryptedBytes = await decryptDS01(encryptedBytes, dek);

    return decryptedBytes;
}