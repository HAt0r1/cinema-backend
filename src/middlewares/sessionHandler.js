import prisma from "../db/prisma.js";

export const requireActiveSession = async (
    req,
    res,
    next,
) => {
    try {
        if (!req.auth) {
            return res.status(401).json({
                message: "Authentication is required",
            });
        }

        const session = await prisma.userSession.findUnique({
            where: {
                id: req.auth.sessionId,
            },
        });

        if (!session) {
            return res.status(401).json({
                message: "Session not found",
            });
        }

        if (session.userId !== req.auth.userId) {
            return res.status(401).json({
                message: "Invalid session",
            });
        }

        if (session.jwtId !== req.auth.jwtId) {
            return res.status(401).json({
                message: "Invalid session token",
            });
        }

        if (session.revokedAt) {
            return res.status(401).json({
                message: "Session has been revoked",
            });
        }

        if (session.expiresAt <= new Date()) {
            return res.status(401).json({
                message: "Session has expired",
            });
        }

        await prisma.userSession.update({
            where: {
                id: session.id,
            },
            data: {
                lastActivityAt: new Date(),
            },
        });

        req.session = session;

        next();
    } catch (error) {
        next(error);
    }
};