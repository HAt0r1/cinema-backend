import { Router } from "express";

import {
    getAllMovies,
    getMovie,
    createMovieController,
    updateMovieController,
    deactivateMovieController
} from "../controllers/movieController.js";

import { requireAuth } from "../middlewares/authHandler.js";
import { requireActiveSession } from "../middlewares/sessionHandler.js";
import { requireRole } from "../middlewares/roleHandler.js";
import { ROLES } from "../constants/roles.js";

const router = Router();

router.get("/", getAllMovies);
router.get("/:id", getMovie);

router.delete(
    "/:id",
    requireAuth,
    requireActiveSession,
    requireRole(ROLES.ADMIN),
    deactivateMovieController,
);

router.post(
    "/",
    requireAuth,
    requireActiveSession,
    requireRole(ROLES.ADMIN),
    createMovieController,
);

router.patch(
    "/:id",
    requireAuth,
    requireActiveSession,
    requireRole(ROLES.ADMIN),
    updateMovieController,
);

export default router;