import jwt from "jsonwebtoken";

const getMfaSecret = () => {
    const secret = process.env.MFA_CHALLENGE_SECRET;

    if (!secret) {
        throw new Error("MFA_CHALLENGE_SECRET_NOT_CONFIGURED");
    }

    return secret;
};

const getAccessSecret = () => {
    const secret = process.env.JWT_ACCESS_SECRET;

    if (!secret) {
        throw new Error("JWT_ACCESS_SECRET_NOT_CONFIGURED");
    }

    return secret;
};

export const createMfaChallengeToken = (userId) => {
    return jwt.sign(
        {
            purpose: "MFA_CHALLENGE",
        },
        getMfaSecret(),
        {
            algorithm: "HS256",
            subject: String(userId),
            expiresIn: "10m",
            issuer: "cinema-backend",
            audience: "cinema-mfa",
        },
    );
};

export const verifyMfaChallengeToken = (token) => {
    try {
        const payload = jwt.verify(
            token,
            getMfaSecret(),
            {
                algorithms: ["HS256"],
                issuer: "cinema-backend",
                audience: "cinema-mfa",
            },
        );

        if (payload.purpose !== "MFA_CHALLENGE") {
            throw new Error();
        }

        return {
            userId: Number(payload.sub),
        };
    } catch {
        const error = new Error("INVALID_MFA_CHALLENGE");
        error.statusCode = 401;
        throw error;
    }
};

export const createAccessToken = ({
                                      userId,
                                      sessionId,
                                      jwtId,
                                      roles,
                                  }) => {
    return jwt.sign(
        {
            sessionId,
            roles,
            type: "ACCESS",
        },
        getAccessSecret(),
        {
            algorithm: "HS256",
            subject: String(userId),
            jwtid: jwtId,
            expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "1h",
            issuer: "cinema-backend",
            audience: "cinema-api",
        },
    );
};

export const verifyAccessToken = (token) => {
    try {
        const payload = jwt.verify(
            token,
            getAccessSecret(),
            {
                algorithms: ["HS256"],
                issuer: "cinema-backend",
                audience: "cinema-api",
            },
        );

        if (
            payload.type !== "ACCESS" ||
            !payload.sub ||
            !payload.sessionId ||
            !payload.jti
        ) {
            throw new Error();
        }

        return {
            userId: Number(payload.sub),
            sessionId: payload.sessionId,
            jwtId: payload.jti,
            roles: Array.isArray(payload.roles)
                ? payload.roles
                : [],
        };
    } catch {
        const error = new Error("INVALID_ACCESS_TOKEN");
        error.statusCode = 401;
        throw error;
    }
};