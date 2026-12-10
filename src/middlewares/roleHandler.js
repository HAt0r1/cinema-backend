import { logSecurityEvent } from "../services/securityServis.js";
import { SECURITY_EVENTS } from "../constants/securityEvents.js";

export const requireRole = (...allowedRoles) => {
    return async (req, res, next) => {
        if (!req.auth) {
            return res.status(401).json({
                message: "Authentication is required",
            });
        }

        const userRoles = req.auth.roles || [];

        const hasAccess = allowedRoles.some((role) =>
            userRoles.includes(role),
        );

        if (!hasAccess) {

            await logSecurityEvent({
                userId: req.auth.userId,
                sessionId: req.auth.sessionId,
                eventType: SECURITY_EVENTS.ACCESS_DENIED,
                result: "DENIED",
                ipAddress: req.ip,
                userAgent: req.headers["user-agent"] || null,
                resource: req.originalUrl,
                metadata: {
                    requiredRoles: allowedRoles,
                    userRoles,
                },
            });

            return res.status(403).json({
                message: "Access denied",
            });
        }

        next();
    };
};