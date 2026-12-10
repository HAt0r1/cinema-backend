import crypto from "crypto";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12;

const getEncryptionKey = () => {
    const key = process.env.TOTP_ENCRYPTION_KEY;

    if (!key) {
        throw new Error("TOTP_ENCRYPTION_KEY_NOT_CONFIGURED");
    }

    const buffer = Buffer.from(key, "hex");

    if (buffer.length !== 32) {
        throw new Error("INVALID_TOTP_ENCRYPTION_KEY");
    }

    return buffer;
};

export const encrypt = (value) => {
    const key = getEncryptionKey();
    const iv = crypto.randomBytes(IV_LENGTH);

    const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

    const encrypted = Buffer.concat([cipher.update(value, "utf8"), cipher.final(),]);

    const authTag = cipher.getAuthTag();

    return [
        iv.toString("hex"),
        authTag.toString("hex"),
        encrypted.toString("hex"),
    ].join(":");
};

export const decrypt = (value) => {
    const key = getEncryptionKey();

    const [ivHex, authTagHex, encryptedHex] = value.split(":");

    if (!ivHex || !authTagHex || !encryptedHex) {
        throw new Error("INVALID_ENCRYPTED_VALUE");
    }

    const decipher = crypto.createDecipheriv(
        ALGORITHM,
        key,
        Buffer.from(ivHex, "hex"),
    );

    decipher.setAuthTag(
        Buffer.from(authTagHex, "hex"),
    );

    const decrypted = Buffer.concat([
        decipher.update(
            Buffer.from(encryptedHex, "hex"),
        ),
        decipher.final(),
    ]);

    return decrypted.toString("utf8");
};