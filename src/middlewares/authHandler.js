import { verifyAccessToken } from "../services/tokenService.js";

export const requireAuth = (req, res, next) => {
    try {
        const authorization = req.headers.authorization;

        if (!authorization?.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Access token is required",
            });
        }

        const token = authorization.slice(7);

        const payload = verifyAccessToken(token);

        req.auth = {
            userId: payload.userId,
            sessionId: payload.sessionId,
            jwtId: payload.jwtId,
            roles: payload.roles,
        };

        next();
    } catch (error) {
        next(error);
    }
};