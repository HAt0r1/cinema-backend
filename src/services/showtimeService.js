import prisma from "../db/prisma.js";

export const getShowtimes = async () => {
    return prisma.showtime.findMany({
        where: {
            startsAt: {
                gte: new Date(),
            },
        },
        include: {
            movie: {
                select: {
                    id: true,
                    title: true,
                    posterUrl: true,
                    durationMinutes: true,
                },
            },
        },
        orderBy: {
            startsAt: "asc",
        },
    });
};

export const getMovieShowtimes = async (movieId) => {
    const movie = await prisma.movie.findUnique({
        where: {
            id: movieId,
        },
    });

    if (!movie || !movie.isActive) {
        const error = new Error("MOVIE_NOT_FOUND");
        error.statusCode = 404;
        throw error;
    }

    return prisma.showtime.findMany({
        where: {
            movieId,
            startsAt: {
                gte: new Date(),
            },
        },
        orderBy: {
            startsAt: "asc",
        },
    });
};

export const createShowtime = async (data) => {
    const movie = await prisma.movie.findUnique({
        where: {
            id: data.movieId,
        },
    });

    if (!movie) {
        const error = new Error("MOVIE_NOT_FOUND");
        error.statusCode = 404;
        throw error;
    }

    return prisma.showtime.create({
        data: {
            movieId: data.movieId,
            startsAt: new Date(data.startsAt),
            price: data.price,
        },
        include: {
            movie: {
                select: {
                    id: true,
                    title: true,
                },
            },
        },
    });
};

export const updateShowtime = async (
    showtimeId,
    data,
) => {
    const showtime = await prisma.showtime.findUnique({
        where: {
            id: showtimeId,
        },
    });

    if (!showtime) {
        const error = new Error("SHOWTIME_NOT_FOUND");
        error.statusCode = 404;
        throw error;
    }

    if (data.movieId) {
        const movie = await prisma.movie.findUnique({
            where: {
                id: data.movieId,
            },
        });

        if (!movie) {
            const error = new Error("MOVIE_NOT_FOUND");
            error.statusCode = 404;
            throw error;
        }
    }

    return prisma.showtime.update({
        where: {
            id: showtimeId,
        },
        data: {
            ...data,
            ...(data.startsAt && {
                startsAt: new Date(data.startsAt),
            }),
        },
    });
};