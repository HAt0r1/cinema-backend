import "dotenv/config";
import { PrismaClient } from "../generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

const TMDB_ACCESS_TOKEN = process.env.TMDB_ACCESS_TOKEN;

if (!TMDB_ACCESS_TOKEN) {
    throw new Error("TMDB_ACCESS_TOKEN is not configured");
}

const TMDB_API = "https://api.themoviedb.org/3";
const TMDB_IMAGE = "https://image.tmdb.org/t/p/w500";

const headers = {
    Authorization: `Bearer ${TMDB_ACCESS_TOKEN}`,
    accept: "application/json",
};

async function fetchJson(url: string) {
    const response = await fetch(url, {
        headers,
    });

    if (!response.ok) {
        throw new Error(
            `TMDB request failed: ${response.status} ${response.statusText}`,
        );
    }

    return response.json();
}

async function getMovies() {
    const url =
        `${TMDB_API}/movie/popular` +
        "?language=uk-UA&page=1";

    const data = await fetchJson(url);

    return data.results.slice(0, 12);
}

async function getMovieDetails(movieId: number) {
    return fetchJson(
        `${TMDB_API}/movie/${movieId}` +
        "?language=uk-UA&append_to_response=videos",
    );
}

function getTrailerUrl(videos: any) {
    const trailer = videos?.results?.find(
        (video: any) =>
            video.site === "YouTube" &&
            video.type === "Trailer",
    );

    if (!trailer) {
        return null;
    }

    return `https://www.youtube.com/watch?v=${trailer.key}`;
}

async function main() {
    const movies = await getMovies();

    for (const movie of movies) {
        const details = await getMovieDetails(movie.id);

        const durationMinutes =
            details.runtime && details.runtime > 0
                ? details.runtime
                : 120;

        const genre = details.genres
            ?.map((item: any) => item.name)
            .join(", ");

        const posterUrl = details.poster_path
            ? `${TMDB_IMAGE}${details.poster_path}`
            : null;

        const trailerUrl = getTrailerUrl(details.videos);

        const releaseDate = details.release_date
            ? new Date(`${details.release_date}T00:00:00.000Z`)
            : null;

        const existingMovie = await prisma.movie.findFirst({
            where: {
                title: details.title,
                releaseDate,
            },
        });

        if (existingMovie) {
            console.log(`Skipped: ${details.title}`);
            continue;
        }

        await prisma.movie.create({
            data: {
                title: details.title,
                originalTitle: details.original_title || null,

                description:
                    details.overview ||
                    "Movie description is not available.",

                genre: genre || null,
                durationMinutes,

                ageRating: null,

                releaseDate,
                posterUrl,
                trailerUrl,

                isActive: true,
            },
        });

        console.log(`Imported: ${details.title}`);
    }
}

main()
    .then(() => {
        console.log("Movie import completed successfully");
    })
    .catch((error) => {
        console.error("Movie import failed:", error);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });