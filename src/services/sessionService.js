import crypto from "crypto";
import prisma from "../db/prisma.js";

const SESSION_LIFETIME_HOURS = 8;

export const createUserSession = async ({
                                            userId,
                                            ipAddress,
                                            userAgent,
                                        }) => {
    const sessionId = crypto.randomUUID();
    const jwtId = crypto.randomUUID();

    const expiresAt = new Date(
        Date.now() +
        SESSION_LIFETIME_HOURS * 60 * 60 * 1000,
    );

    const session = await prisma.userSession.create({
        data: {
            id: sessionId,
            userId,
            jwtId,
            ipAddress,
            userAgent,
            expiresAt,
        },
    });

    return session;
};

export const getUserSessions = async (userId) => {
    const sessions = await prisma.userSession.findMany({
        where: {
            userId,
        },
        orderBy: {
            createdAt: "desc",
        },
        select: {
            id: true,
            ipAddress: true,
            userAgent: true,
            createdAt: true,
            lastActivityAt: true,
            expiresAt: true,
            revokedAt: true,
            revokeReason: true,
        },
    });

    return sessions.map((session) => ({
        ...session,
        isActive:
            !session.revokedAt &&
            session.expiresAt > new Date(),
    }));
};

export const revokeSessionById = async ({userId, sessionId, reason = "USER_REVOKED"}) => {
    const session = await prisma.userSession.findUnique({
        where: {
            id: sessionId,
        },
    });

    if (!session || session.userId !== userId) {
        const error = new Error("SESSION_NOT_FOUND");
        error.statusCode = 404;
        throw error;
    }

    if (session.revokedAt) {
        return session;
    }

    return prisma.userSession.update({
        where: {
            id: sessionId,
        },
        data: {
            revokedAt: new Date(),
            revokeReason: reason,
        },
    });
};

export const logoutCurrentSession = async ({userId, sessionId}) => {
    return revokeSessionById({
        userId,
        sessionId,
        reason: "LOGOUT",
    });
};

export const logoutAllSessions = async ({userId, currentSessionId}) => {
    return prisma.userSession.updateMany({
        where: {
            userId,
            id: {
                not: currentSessionId,
            },
            revokedAt: null,
        },
        data: {
            revokedAt: new Date(),
            revokeReason: "LOGOUT_ALL",
        },
    });
};