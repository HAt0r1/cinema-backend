import { getSecurityEvents } from "../services/adminService.js";

export const getSecurityEventsController = async (
    req,
    res,
    next,
) => {
    try {
        const events = await getSecurityEvents({
            limit: 100,
        });

        return res.status(200).json({
            events,
        });
    } catch (error) {
        next(error);
    }
};