import prisma from "../db/prisma.js";

export const logSecurityEvent = async ({userId = null, sessionId = null, eventType, result = "INFO", ipAddress = null, userAgent = null, resource = null, metadata = null,}) => {
    try {
        await prisma.securityEvent.create({
            data: {
                userId,
                sessionId,
                eventType,
                result,
                ipAddress,
                userAgent,
                resource,
                metadata,
            },
        });
    } catch (error) {
        console.error("Failed to write security event:", error);
    }
};