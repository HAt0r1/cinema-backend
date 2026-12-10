import {
    createMovieSchema,
    updateMovieSchema,
} from "../validation/movieValidation.js";

import {
    getMovies,
    getMovieById,
    createMovie,
    updateMovie,
    deactivateMovie
} from "../services/movieService.js";

export const getAllMovies = async (req, res, next) => {
    try {
        const movies = await getMovies();

        return res.status(200).json({
            movies,
        });
    } catch (error) {
        next(error);
    }
};

export const getMovie = async (req, res, next) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id)) {
            return res.status(400).json({
                message: "Invalid movie id",
            });
        }

        const movie = await getMovieById(id);

        return res.status(200).json({
            movie,
        });
    } catch (error) {
        next(error);
    }
};

export const createMovieController = async (
    req,
    res,
    next,
) => {
    try {
        const validationResult = createMovieSchema.safeParse(req.body);

        if (!validationResult.success) {
            return res.status(400).json({
                message: "Invalid movie data",
                errors: validationResult.error.flatten().fieldErrors,
            });
        }

        const movie = await createMovie(validationResult.data);

        return res.status(201).json({
            message: "Movie created successfully",
            movie,
        });
    } catch (error) {
        next(error);
    }
};

export const updateMovieController = async (
    req,
    res,
    next,
) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id)) {
            return res.status(400).json({
                message: "Invalid movie id",
            });
        }

        const validationResult = updateMovieSchema.safeParse(req.body);

        if (!validationResult.success) {
            return res.status(400).json({
                message: "Invalid movie data",
                errors: validationResult.error.flatten().fieldErrors,
            });
        }

        const movie = await updateMovie(
            id,
            validationResult.data,
        );

        return res.status(200).json({
            message: "Movie updated successfully",
            movie,
        });
    } catch (error) {
        next(error);
    }
};

export const deactivateMovieController = async (
    req,
    res,
    next,
) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id)) {
            return res.status(400).json({
                message: "Invalid movie id",
            });
        }

        const movie = await deactivateMovie(id);

        return res.status(200).json({
            message: "Movie deactivated successfully",
            movie,
        });
    } catch (error) {
        next(error);
    }
};