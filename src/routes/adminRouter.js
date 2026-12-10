import { Router } from "express";

import { requireAuth } from "../middlewares/authHandler.js";
import { requireActiveSession } from "../middlewares/sessionHandler.js";
import { requireRole } from "../middlewares/roleHandler.js";
import { getSecurityEventsController } from "../controllers/adminController.js";

import { ROLES } from "../constants/roles.js";

const router = Router();

router.use(
    requireAuth,
    requireActiveSession,
    requireRole(ROLES.ADMIN),
);

router.get("/test", (req, res) => {
    return res.status(200).json({
        message: "Admin access granted",
    });
});

router.get(
    "/security-events",
    getSecurityEventsController,
);

export default router;