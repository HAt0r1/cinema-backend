import { Router } from "express";

import { getShowtimeSeats } from "../controllers/seatController.js";

const router = Router();

router.get("/:id/seats", getShowtimeSeats);

export default router;