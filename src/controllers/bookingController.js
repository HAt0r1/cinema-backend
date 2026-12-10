import { createBookingSchema } from "../validation/bookingValidation.js";

import {
    createBooking,
    getUserBookings,
} from "../services/bookingService.js";

export const createBookingController = async (
    req,
    res,
    next,
) => {
    try {
        const validationResult =
            createBookingSchema.safeParse(req.body);

        if (!validationResult.success) {
            return res.status(400).json({
                message: "Invalid booking data",
                errors:
                validationResult.error.flatten().fieldErrors,
            });
        }

        const booking = await createBooking({
            userId: req.auth.userId,
            showtimeId:
            validationResult.data.showtimeId,
            seatId:
            validationResult.data.seatId,
        });

        return res.status(201).json({
            message: "Seat booked successfully",
            booking,
        });
    } catch (error) {
        next(error);
    }
};

export const getMyBookings = async (
    req,
    res,
    next,
) => {
    try {
        const bookings = await getUserBookings(
            req.auth.userId,
        );

        return res.status(200).json({
            bookings,
        });
    } catch (error) {
        next(error);
    }
};