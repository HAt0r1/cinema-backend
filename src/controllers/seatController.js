import { getSeatsByShowtime } from "../services/seatService.js";

export const getShowtimeSeats = async (
    req,
    res,
    next,
) => {
    try {
        const showtimeId = Number(req.params.id);

        if (!Number.isInteger(showtimeId)) {
            return res.status(400).json({
                message: "Invalid showtime id",
            });
        }

        const result = await getSeatsByShowtime(showtimeId);

        return res.status(200).json(result);
    } catch (error) {
        next(error);
    }
};