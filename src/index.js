import express from "express";
import cors from "cors";
import helmet from "helmet";
import prisma from "./db/prisma.js";

import authRouter from "./routes/authRouter.js";
import sessionRouter from "./routes/sessionRouter.js";
import adminRouter from "./routes/adminRouter.js";
import movieRouter from "./routes/movieRouter.js";
import showtimeRouter from "./routes/showtimeRouter.js";
import seatRouter from "./routes/seatRouter.js";
import bookingRouter from "./routes/bookingRouter.js";
import { errorHandler } from "./middlewares/errorHandler.js";

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
    res.status(200).json({
        status: "ok",
        message: "Cinema backend is running",
    });
});

app.get("/api/db-health", async (req, res) => {
    try {
        await prisma.$queryRaw`SELECT 1`;

        return res.status(200).json({
            status: "ok",
            database: "connected",
        });
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            status: "error",
            database: "disconnected",
        });
    }
});

app.use("/api/auth", authRouter);
app.use("/api/sessions", sessionRouter);
app.use("/api/admin", adminRouter);
app.use("/api/movies", movieRouter);
app.use("/api/showtimes", showtimeRouter);
app.use("/api/showtimes", seatRouter);
app.use("/api/bookings", bookingRouter);

app.use(errorHandler);

export default app;