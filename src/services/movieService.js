import prisma from "../db/prisma.js";

export const getMovies = async () => {
    return prisma.movie.findMany({
        where: {
            isActive: true,
        },
        orderBy: {
            releaseDate: "desc",
        },
    });
};

export const getMovieById = async (id) => {
    const movie = await prisma.movie.findUnique({
        where: {
            id,
        },
        include: {
            showtimes: {
                orderBy: {
                    startsAt: "asc",
                },
            },
        },
    });

    if (!movie || !movie.isActive) {
        const error = new Error("MOVIE_NOT_FOUND");
        error.statusCode = 404;
        throw error;
    }

    return movie;
};

export const createMovie = async (data) => {
    return prisma.movie.create({
        data: {
            ...data,
            releaseDate: data.releaseDate
                ? new Date(data.releaseDate)
                : null,
        },
    });
};

export const updateMovie = async (id, data) => {
    const existingMovie = await prisma.movie.findUnique({
        where: {
            id,
        },
    });

    if (!existingMovie) {
        const error = new Error("MOVIE_NOT_FOUND");
        error.statusCode = 404;
        throw error;
    }

    return prisma.movie.update({
        where: {
            id,
        },
        data: {
            ...data,
            ...(data.releaseDate && {
                releaseDate: new Date(data.releaseDate),
            }),
        },
    });
};

export const deactivateMovie = async (id) => {
    const movie = await prisma.movie.findUnique({
        where: { id },
    });

    if (!movie) {
        const error = new Error("MOVIE_NOT_FOUND");
        error.statusCode = 404;
        throw error;
    }

    return prisma.movie.update({
        where: { id },
        data: {
            isActive: false,
        },
    });
};