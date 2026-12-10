import { Router } from "express";

import {
    createBookingController,
    getMyBookings,
} from "../controllers/bookingController.js";

import { requireAuth } from "../middlewares/authHandler.js";
import { requireActiveSession } from "../middlewares/sessionHandler.js";

const router = Router();

router.use(
    requireAuth,
    requireActiveSession,
);

router.post("/", createBookingController);

router.get("/me", getMyBookings);

export default router;