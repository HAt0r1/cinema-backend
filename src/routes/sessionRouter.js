import { Router } from "express";

import {
    getSessions,
    revokeSession,
    logout,
    logoutAll,
} from "../controllers/sessionController.js";

import { requireAuth } from "../middlewares/authHandler.js";
import { requireActiveSession } from "../middlewares/sessionHandler.js";

const router = Router();

router.use(
    requireAuth,
    requireActiveSession,
);

router.get("/", getSessions);

router.delete("/:id", revokeSession);

router.post("/logout", logout);

router.post("/logout-all", logoutAll);

export default router;