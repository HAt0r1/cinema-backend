import {
    getUserSessions,
    revokeSessionById,
    logoutCurrentSession,
    logoutAllSessions,
} from "../services/sessionService.js";

import { logSecurityEvent } from "../services/securityServis.js";
import { SECURITY_EVENTS } from "../constants/securityEvents.js";

export const getSessions = async (req, res, next) => {
    try {
        const sessions = await getUserSessions(
            req.auth.userId,
        );

        return res.status(200).json({
            sessions,
        });
    } catch (error) {
        next(error);
    }
};

export const revokeSession = async (
    req,
    res,
    next,
) => {
    try {
        const { id } = req.params;

        await revokeSessionById({
            userId: req.auth.userId,
            sessionId: id,
        });

        await logSecurityEvent({
            userId: req.auth.userId,
            sessionId: req.auth.sessionId,
            eventType: SECURITY_EVENTS.SESSION_REVOKED,
            result: "SUCCESS",
            ipAddress: req.ip,
            userAgent: req.headers["user-agent"] || null,
            resource: `/api/sessions/${id}`,
            metadata: {
                revokedSessionId: id,
            },
        });

        return res.status(200).json({
            message: "Session revoked successfully",
        });
    } catch (error) {
        next(error);
    }
};

export const logout = async (req, res, next) => {
    try {
        await logoutCurrentSession({
            userId: req.auth.userId,
            sessionId: req.auth.sessionId,
        });

        await logSecurityEvent({
            userId: req.auth.userId,
            sessionId: req.auth.sessionId,
            eventType: SECURITY_EVENTS.LOGOUT,
            result: "SUCCESS",
            ipAddress: req.ip,
            userAgent: req.headers["user-agent"] || null,
            resource: "/api/sessions/logout",
        });

        return res.status(200).json({
            message: "Logged out successfully",
        });
    } catch (error) {
        next(error);
    }
};

export const logoutAll = async (
    req,
    res,
    next,
) => {
    try {
        const result = await logoutAllSessions({
            userId: req.auth.userId,
            currentSessionId: req.auth.sessionId,
        });

        await logSecurityEvent({
            userId: req.auth.userId,
            sessionId: req.auth.sessionId,
            eventType: SECURITY_EVENTS.LOGOUT_ALL,
            result: "SUCCESS",
            ipAddress: req.ip,
            userAgent: req.headers["user-agent"] || null,
            resource: "/api/sessions/logout-all",
            metadata: {
                revokedCount: result.count,
            },
        });

        return res.status(200).json({
            message: "All other sessions revoked successfully",
            revokedCount: result.count,
        });
    } catch (error) {
        next(error);
    }
};