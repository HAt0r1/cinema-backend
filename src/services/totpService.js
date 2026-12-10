import {
    generateSecret,
    generateURI,
    verify,
} from "otplib";

import QRCode from "qrcode";

import prisma from "../db/prisma.js";
import {
    encrypt,
    decrypt,
} from "../utils/crypto.js";

const TOTP_ISSUER = "Cinema";

export const setupTotp = async (userId) => {
    const user = await prisma.user.findUnique({
        where: {
            id: userId,
        },
    });

    if (!user) {
        const error = new Error("USER_NOT_FOUND");
        error.statusCode = 404;
        throw error;
    }

    if (!user.isActive) {
        const error = new Error("USER_INACTIVE");
        error.statusCode = 403;
        throw error;
    }

    if (user.totpEnabled) {
        const error = new Error("TOTP_ALREADY_ENABLED");
        error.statusCode = 409;
        throw error;
    }

    const secret = generateSecret();

    const encryptedSecret = encrypt(secret);

    await prisma.user.update({
        where: {
            id: user.id,
        },
        data: {
            totpSecret: encryptedSecret,
        },
    });

    const otpauthUri = generateURI({
        issuer: TOTP_ISSUER,
        label: user.email,
        secret,
    });

    const qrCode = await QRCode.toDataURL(otpauthUri);

    return {
        qrCode,
        manualKey: secret,
    };
};

export const verifyTotpSetup = async (
    userId,
    token,
) => {
    const user = await prisma.user.findUnique({
        where: {
            id: userId,
        },
    });

    if (!user) {
        const error = new Error("USER_NOT_FOUND");
        error.statusCode = 404;
        throw error;
    }

    if (!user.totpSecret) {
        const error = new Error("TOTP_SETUP_NOT_INITIALIZED");
        error.statusCode = 400;
        throw error;
    }

    if (user.totpEnabled) {
        const error = new Error("TOTP_ALREADY_ENABLED");
        error.statusCode = 409;
        throw error;
    }

    const secret = decrypt(user.totpSecret);

    const result = await verify({
        secret,
        token,
    });

    if (!result.valid) {
        const error = new Error("INVALID_TOTP_CODE");
        error.statusCode = 401;
        throw error;
    }

    await prisma.user.update({
        where: {
            id: user.id,
        },
        data: {
            totpEnabled: true,
        },
    });

    return {
        enabled: true,
    };
};

export const verifyTotpLogin = async (
    userId,
    token,
) => {
    const user = await prisma.user.findUnique({
        where: {
            id: userId,
        },

        include: {
            roles: {
                include: {
                    role: true,
                },
            },
        },
    });

    if (!user) {
        const error = new Error("USER_NOT_FOUND");
        error.statusCode = 404;
        throw error;
    }

    if (!user.isActive) {
        const error = new Error("USER_INACTIVE");
        error.statusCode = 403;
        throw error;
    }

    if (!user.totpEnabled || !user.totpSecret) {
        const error = new Error("TOTP_NOT_ENABLED");
        error.statusCode = 400;
        throw error;
    }

    const secret = decrypt(user.totpSecret);

    const result = await verify({
        secret,
        token,
    });

    if (!result.valid) {
        const error = new Error("INVALID_TOTP_CODE");
        error.statusCode = 401;
        throw error;
    }

    return {
        id: user.id,
        email: user.email,
        roles: user.roles.map((item) => item.role.name),
    };
};