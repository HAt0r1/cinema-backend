import argon2 from "argon2";
import prisma from "../db/prisma.js";

export const registerUser = async ({email, password, fullName}) => {
    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await prisma.user.findUnique({
        where: {
            email: normalizedEmail,
        },
    });

    if (existingUser) {
        const error = new Error("USER_ALREADY_EXISTS");
        error.statusCode = 409;
        throw error;
    }

    const userRole = await prisma.role.findUnique({
        where: {
            name: "USER",
        },
    });

    if (!userRole) {
        const error = new Error("USER_ROLE_NOT_FOUND");
        error.statusCode = 500;
        throw error;
    }

    const passwordHash = await argon2.hash(password, {
        type: argon2.argon2id,
        memoryCost: 19456,
        timeCost: 2,
        parallelism: 1,
    });

    const user = await prisma.user.create({
        data: {
            email: normalizedEmail,
            passwordHash,
            fullName: fullName?.trim(),

            roles: {
                create: {
                    roleId: userRole.id,
                },
            },
        },

        select: {
            id: true,
            email: true,
            fullName: true,
            totpEnabled: true,
            isActive: true,
            createdAt: true,

            roles: {
                select: {
                    role: {
                        select: {
                            name: true,
                        },
                    },
                },
            },
        },
    });

    return {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        totpEnabled: user.totpEnabled,
        isActive: user.isActive,
        createdAt: user.createdAt,
        roles: user.roles.map((item) => item.role.name),
    };
};

export const loginUser = async ({
                                    email,
                                    password,
                                }) => {
    const normalizedEmail = email.trim().toLowerCase();

    const user = await prisma.user.findUnique({
        where: {
            email: normalizedEmail,
        },

        include: {
            roles: {
                include: {
                    role: true,
                },
            },
        },
    });

    if (!user) {
        const error = new Error("INVALID_CREDENTIALS");
        error.statusCode = 401;
        throw error;
    }

    const passwordMatches = await argon2.verify(
        user.passwordHash,
        password,
    );

    if (!passwordMatches) {
        const error = new Error("INVALID_CREDENTIALS");
        error.statusCode = 401;
        throw error;
    }

    if (!user.isActive) {
        const error = new Error("USER_INACTIVE");
        error.statusCode = 403;
        throw error;
    }

    return {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        totpEnabled: user.totpEnabled,
        roles: user.roles.map((item) => item.role.name),
    };
};

export const getCurrentUser = async (userId) => {
    const user = await prisma.user.findUnique({
        where: {
            id: userId,
        },

        select: {
            id: true,
            email: true,
            fullName: true,
            totpEnabled: true,
            isActive: true,
            createdAt: true,

            roles: {
                select: {
                    role: {
                        select: {
                            name: true,
                        },
                    },
                },
            },
        },
    });

    if (!user) {
        const error = new Error("USER_NOT_FOUND");
        error.statusCode = 404;
        throw error;
    }

    return {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        totpEnabled: user.totpEnabled,
        isActive: user.isActive,
        createdAt: user.createdAt,
        roles: user.roles.map((item) => item.role.name),
    };
};