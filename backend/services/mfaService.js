import crypto from 'crypto';

/**
 * Decodes a Base32 string into a Buffer.
 * Complies with RFC 4648 Base32 alphabet.
 *
 * @param {string} base32 - The Base32 encoded string to decode.
 * @returns {Buffer} The decoded binary buffer.
 */
export const base32Decode = (base32) => {
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    const cleaned = String(base32).toUpperCase().replace(/[\s-]/g, '').replace(/=+$/, '');
    let bits = '';
    
    for (let i = 0; i < cleaned.length; i++) {
        const idx = alphabet.indexOf(cleaned[i]);
        if (idx === -1) {
            throw new Error(`Invalid Base32 character: ${cleaned[i]}`);
        }
        bits += idx.toString(2).padStart(5, '0');
    }

    const bytes = [];
    for (let i = 0; i + 8 <= bits.length; i += 8) {
        bytes.push(parseInt(bits.slice(i, i + 8), 2));
    }
    return Buffer.from(bytes);
};

/**
 * Encodes a Buffer to a Base32 string.
 *
 * @param {Buffer} buffer - The buffer to encode.
 * @returns {string} The Base32 encoded string.
 */
export const base32Encode = (buffer) => {
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    let bin = '';
    for (let i = 0; i < buffer.length; i++) {
        bin += buffer[i].toString(2).padStart(8, '0');
    }
    
    let base32 = '';
    for (let i = 0; i < bin.length; i += 5) {
        const chunk = bin.slice(i, i + 5);
        if (chunk.length < 5) {
            base32 += alphabet[parseInt(chunk.padEnd(5, '0'), 2)];
        } else {
            base32 += alphabet[parseInt(chunk, 2)];
        }
    }
    return base32;
};

/**
 * Generates an HMAC-based One-Time Password (HOTP) as per RFC 4226.
 *
 * @param {Buffer} secretBuffer - Secret key buffer.
 * @param {number} counter - Time-step counter.
 * @returns {string} The 6-digit passcode.
 */
export const generateHOTP = (secretBuffer, counter) => {
    const buffer = Buffer.alloc(8);
    buffer.writeBigInt64BE(BigInt(counter));

    const hmac = crypto.createHmac('sha1', secretBuffer);
    hmac.update(buffer);
    const hash = hmac.digest();

    const offset = hash[hash.length - 1] & 0xf;
    const binary = ((hash[offset] & 0x7f) << 24) |
                   ((hash[offset + 1] & 0xff) << 16) |
                   ((hash[offset + 2] & 0xff) << 8) |
                   (hash[offset + 3] & 0xff);

    const otp = binary % 1000000;
    return String(otp).padStart(6, '0');
};

export const mfaService = {
    /**
     * Generates a new 160-bit (20 bytes) random Base32 secret key.
     * Also returns the standard otpauth URL for QR Code rendering.
     *
     * @param {string} email - The email associated with the account.
     * @returns {{ secret: string, otpauthUrl: string }}
     */
    generateMfaSecret(email) {
        const bytes = crypto.randomBytes(20);
        const secret = base32Encode(bytes);
        const issuer = 'DharmaSetu';
        const otpauthUrl = `otpauth://totp/${encodeURIComponent(issuer)}:${encodeURIComponent(email)}?secret=${secret}&issuer=${encodeURIComponent(issuer)}&algorithm=SHA1&digits=6&period=30`;
        
        return { secret, otpauthUrl };
    },

    /**
     * Verifies a Time-based One-Time Password (TOTP) passcode as per RFC 6238.
     * Uses a configurable window parameter to account for network/clock drifts.
     *
     * @param {string} secret - Base32 encoded secret key.
     * @param {string} code - The 6-digit user input code.
     * @param {number} [window=1] - Verification window size (default ±1, i.e., 30s before/after).
     * @returns {boolean} True if code matches, false otherwise.
     */
    verifyTotp(secret, code, window = 1) {
        try {
            if (!secret || !code) return false;
            const cleanCode = String(code).trim();
            if (cleanCode.length !== 6 || isNaN(Number(cleanCode))) return false;

            const secretBuffer = base32Decode(secret);
            const currentTime = Math.floor(Date.now() / 1000);
            const counter = Math.floor(currentTime / 30);

            for (let i = -window; i <= window; i++) {
                const generated = generateHOTP(secretBuffer, counter + i);
                if (generated === cleanCode) {
                    return true;
                }
            }
            return false;
        } catch (error) {
            return false;
        }
    }
};
