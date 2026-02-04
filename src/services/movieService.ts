import axios from "axios";
import type { Movie } from "../types/movie";

export interface MovieSearchResponse {
  results: Movie[];
  total_pages: number;
}

export default async function fetchMovies(
  query: string,
  page: number
): Promise<MovieSearchResponse> {
  const config = {
    params: {
      query,
      page,
    },
    headers: {
      accept: "application/json",
      Authorization: `Bearer ${import.meta.env.VITE_TMDB_TOKEN}`,
    },
  };

  const urlResponse = await axios.get<MovieSearchResponse>(
    "https://api.themoviedb.org/3/search/movie",
    config
  );
  return urlResponse.data;
}
