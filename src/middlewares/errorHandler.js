export const errorHandler = (error, req, res, next) => {
    console.error(error);

    if (error.message === "USER_ALREADY_EXISTS") {
        return res.status(409).json({
            message: "User with this email already exists",
        });
    }

    if (error.message === "USER_ROLE_NOT_FOUND") {
        return res.status(500).json({
            message: "Default user role is not configured",
        });
    }

    if (error.message === "INVALID_CREDENTIALS") {
        return res.status(401).json({
            message: "Invalid email or password",
        });
    }

    if (error.message === "USER_INACTIVE") {
        return res.status(403).json({
            message: "User account is inactive",
        });
    }

    if (error.message === "INVALID_MFA_CHALLENGE") {
        return res.status(401).json({
            message: "Invalid or expired MFA challenge token",
        });
    }

    if (error.message === "TOTP_ALREADY_ENABLED") {
        return res.status(409).json({
            message: "TOTP is already enabled",
        });
    }

    if (error.message === "TOTP_SETUP_NOT_INITIALIZED") {
        return res.status(400).json({
            message: "TOTP setup has not been initialized",
        });
    }

    if (error.message === "INVALID_TOTP_CODE") {
        return res.status(401).json({
            message: "Invalid TOTP code",
        });
    }

    if (error.message === "USER_NOT_FOUND") {
        return res.status(404).json({
            message: "User not found",
        });
    }

    if (error.message === "TOTP_NOT_ENABLED") {
        return res.status(400).json({
            message: "TOTP is not enabled for this user",
        });
    }

    if (error.message === "INVALID_ACCESS_TOKEN") {
        return res.status(401).json({
            message: "Invalid or expired access token",
        });
    }

    if (error.message === "SESSION_NOT_FOUND") {
        return res.status(404).json({
            message: "Session not found",
        });
    }

    if (error.message === "MOVIE_NOT_FOUND") {
        return res.status(404).json({
            message: "Movie not found",
        });
    }

    if (error.message === "SHOWTIME_NOT_FOUND") {
        return res.status(404).json({
            message: "Showtime not found",
        });
    }

    if (error.message === "SEAT_NOT_FOUND") {
        return res.status(404).json({
            message: "Seat not found",
        });
    }

    if (error.message === "SEAT_ALREADY_BOOKED") {
        return res.status(409).json({
            message: "Seat is already booked",
        });
    }

    if (error.message === "SHOWTIME_ALREADY_STARTED") {
        return res.status(400).json({
            message: "Showtime has already started",
        });
    }

    return res.status(error.statusCode || 500).json({
        message: "Internal server error",
    });
};