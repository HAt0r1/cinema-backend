import { Router } from "express";

import {
    getAllShowtimes,
    getShowtimesByMovie,
    createShowtimeController,
    updateShowtimeController,
} from "../controllers/showtimeController.js";

import { requireAuth } from "../middlewares/authHandler.js";
import { requireActiveSession } from "../middlewares/sessionHandler.js";
import { requireRole } from "../middlewares/roleHandler.js";
import { ROLES } from "../constants/roles.js";

const router = Router();

router.get("/", getAllShowtimes);

router.get(
    "/movie/:id",
    getShowtimesByMovie,
);

router.post(
    "/",
    requireAuth,
    requireActiveSession,
    requireRole(ROLES.ADMIN),
    createShowtimeController,
);

router.patch(
    "/:id",
    requireAuth,
    requireActiveSession,
    requireRole(ROLES.ADMIN),
    updateShowtimeController,
);

export default router;