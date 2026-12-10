import { z } from "zod";

export const registerSchema = z.object({
    email: z
        .string()
        .email("Invalid email address"),

    password: z
        .string()
        .min(8, "Password must contain at least 8 characters")
        .max(128, "Password is too long"),

    fullName: z
        .string()
        .min(2, "Full name must contain at least 2 characters")
        .max(150, "Full name is too long")
        .optional(),
});

export const loginSchema = z.object({
    email: z
        .string()
        .email("Invalid email address"),

    password: z
        .string()
        .min(1, "Password is required")
        .max(128, "Password is too long"),
});

export const totpCodeSchema = z.object({
    code: z
        .string()
        .regex(/^\d{6}$/, "TOTP code must contain exactly 6 digits"),
});