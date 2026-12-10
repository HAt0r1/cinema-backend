import { verifyMfaChallengeToken } from "../services/tokenService.js";

export const requireMfaChallenge = (req, res, next) => {
    try {
        const authorization = req.headers.authorization;

        if (!authorization?.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "MFA challenge token is required",
            });
        }

        const token = authorization.slice(7);

        const { userId } = verifyMfaChallengeToken(token);

        req.mfa = {
            userId,
        };

        next();
    } catch (error) {
        next(error);
    }
};