import { Router } from "express";

import {
    register,
    login,
    setupTotpController,
    verifyTotpSetupController,
    verifyTotpLoginController,
    getMe
} from "../controllers/authController.js";

import { requireMfaChallenge} from "../middlewares/mfaHandler.js";
import { requireAuth } from "../middlewares/authHandler.js";
import { requireActiveSession } from "../middlewares/sessionHandler.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);

router.post(
    "/totp/setup",
    requireMfaChallenge,
    setupTotpController,
);

router.post(
    "/totp/verify-setup",
    requireMfaChallenge,
    verifyTotpSetupController,
);

router.post(
    "/totp/verify",
    requireMfaChallenge,
    verifyTotpLoginController,
);

router.get(
    "/me",
    requireAuth,
    requireActiveSession,
    getMe,
);

export default router;