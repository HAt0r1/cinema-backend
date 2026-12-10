import {
    registerSchema,
    loginSchema,
    totpCodeSchema
} from "../validation/authValidation.js";

import { createMfaChallengeToken, createAccessToken } from "../services/tokenService.js";
import { createUserSession } from "../services/sessionService.js";

import {
    setupTotp,
    verifyTotpSetup,
    verifyTotpLogin
} from "../services/totpService.js";

import {
    registerUser,
    loginUser,
    getCurrentUser
} from "../services/authService.js";

import { logSecurityEvent } from "../services/securityServis.js";
import { SECURITY_EVENTS } from "../constants/securityEvents.js";

export const register = async (req, res, next) => {
    try {
        const validationResult = registerSchema.safeParse(req.body);

        if (!validationResult.success) {
            return res.status(400).json({
                message: "Invalid registration data",
                errors: validationResult.error.flatten().fieldErrors,
            });
        }

        const user = await registerUser(validationResult.data);

        await logSecurityEvent({
            userId: user.id,
            eventType: SECURITY_EVENTS.REGISTER_SUCCESS,
            result: "SUCCESS",
            ipAddress: req.ip,
            userAgent: req.headers["user-agent"] || null,
            resource: "/api/auth/register",
        });

        return res.status(201).json({
            message: "User registered successfully",
            user,
        });
    } catch (error) {
        next(error);
    }
};

export const login = async (req, res, next) => {
    try {
        const validationResult = loginSchema.safeParse(req.body);

        if (!validationResult.success) {
            return res.status(400).json({
                message: "Invalid login data",
                errors: validationResult.error.flatten().fieldErrors,
            });
        }

        const user = await loginUser(validationResult.data);

        await logSecurityEvent({
            userId: user.id,
            eventType: SECURITY_EVENTS.LOGIN_SUCCESS,
            result: "SUCCESS",
            ipAddress: req.ip,
            userAgent: req.headers["user-agent"] || null,
            resource: "/api/auth/login",
        });

        const challengeToken = createMfaChallengeToken(user.id);

        if (!user.totpEnabled) {
            return res.status(200).json({
                message: "Password verified. TOTP setup is required",
                nextStep: "TOTP_SETUP_REQUIRED",
                challengeToken,
            });
        }

        return res.status(200).json({
            message: "Password verified. TOTP verification is required",
            nextStep: "TOTP_REQUIRED",
            challengeToken,
        });
    } catch (error) {
        if (error.message === "INVALID_CREDENTIALS") {
            await logSecurityEvent({
                eventType: SECURITY_EVENTS.LOGIN_FAILURE,
                result: "FAILURE",
                ipAddress: req.ip,
                userAgent: req.headers["user-agent"] || null,
                resource: "/api/auth/login",
            });
        }

        next(error);
    }
};

export const setupTotpController = async (req, res, next) => {
    try {
        const result = await setupTotp(req.mfa.userId);

        await logSecurityEvent({
            userId: req.mfa.userId,
            eventType: SECURITY_EVENTS.TOTP_SETUP_SUCCESS,
            result: "SUCCESS",
            ipAddress: req.ip,
            userAgent: req.headers["user-agent"] || null,
            resource: "/api/auth/totp/setup",
        });

        return res.status(200).json({
            message: "TOTP setup initialized successfully",
            qrCode: result.qrCode,
            manualKey: result.manualKey,
        });
    } catch (error) {
        next(error);
    }
};

export const verifyTotpSetupController = async (req, res, next) => {
    try {
        const validationResult = totpCodeSchema.safeParse(req.body);

        if (!validationResult.success) {
            return res.status(400).json({
                message: "Invalid TOTP verification data",
                errors: validationResult.error.flatten().fieldErrors,
            });
        }

        await verifyTotpSetup(
            req.mfa.userId,
            validationResult.data.code,
        );

        await logSecurityEvent({
            userId: req.mfa.userId,
            eventType: SECURITY_EVENTS.TOTP_SUCCESS,
            result: "SUCCESS",
            ipAddress: req.ip,
            userAgent: req.headers["user-agent"] || null,
            resource: "/api/auth/totp/verify-setup",
        });

        return res.status(200).json({
            message: "TOTP enabled successfully",
            totpEnabled: true,
        });
    } catch (error) {
        if (error.message === "INVALID_TOTP_CODE") {
            await logSecurityEvent({
                userId: req.mfa?.userId || null,
                eventType: SECURITY_EVENTS.TOTP_FAILURE,
                result: "FAILURE",
                ipAddress: req.ip,
                userAgent: req.headers["user-agent"] || null,
                resource: "/api/auth/totp/verify-setup",
            });
        }
        next(error);
    }
};

export const verifyTotpLoginController = async (
    req,
    res,
    next,
) => {
    try {
        const validationResult = totpCodeSchema.safeParse(req.body);

        if (!validationResult.success) {
            return res.status(400).json({
                message: "Invalid TOTP verification data",
                errors: validationResult.error.flatten().fieldErrors,
            });
        }

        const user = await verifyTotpLogin(
            req.mfa.userId,
            validationResult.data.code,
        );

        const session = await createUserSession({
            userId: user.id,
            ipAddress: req.ip,
            userAgent: req.headers["user-agent"] || null,
        });

        await logSecurityEvent({
            userId: user.id,
            eventType: SECURITY_EVENTS.TOTP_SUCCESS,
            result: "SUCCESS",
            ipAddress: req.ip,
            userAgent: req.headers["user-agent"] || null,
            resource: "/api/auth/totp/verify",
        });

        await logSecurityEvent({
            userId: user.id,
            sessionId: session.id,
            eventType: SECURITY_EVENTS.SESSION_CREATED,
            result: "SUCCESS",
            ipAddress: req.ip,
            userAgent: req.headers["user-agent"] || null,
            resource: "/api/auth/totp/verify",
        });

        const accessToken = createAccessToken({
            userId: user.id,
            sessionId: session.id,
            jwtId: session.jwtId,
            roles: user.roles,
        });

        return res.status(200).json({
            message: "Authentication completed successfully",
            accessToken,
            session: {
                id: session.id,
                expiresAt: session.expiresAt,
            },
            user: {
                id: user.id,
                email: user.email,
                roles: user.roles,
            },
        });
    } catch (error) {
        if (error.message === "INVALID_TOTP_CODE") {
            await logSecurityEvent({
                userId: req.mfa?.userId || null,
                eventType: SECURITY_EVENTS.TOTP_FAILURE,
                result: "FAILURE",
                ipAddress: req.ip,
                userAgent: req.headers["user-agent"] || null,
                resource: "/api/auth/totp/verify",
            });
        }

        next(error);
    }
};

export const getMe = async (req, res, next) => {
    try {
        const user = await getCurrentUser(req.auth.userId);

        return res.status(200).json({
            user,
        });
    } catch (error) {
        next(error);
    }
};