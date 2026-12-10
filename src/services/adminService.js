import prisma from "../db/prisma.js";

export const getSecurityEvents = async ({
                                            limit = 100,
                                        }) => {
    return prisma.securityEvent.findMany({
        take: limit,
        orderBy: {
            createdAt: "desc",
        },

        select: {
            id: true,
            eventType: true,
            result: true,
            userId: true,
            sessionId: true,
            ipAddress: true,
            userAgent: true,
            resource: true,
            metadata: true,
            createdAt: true,
        },
    });
};