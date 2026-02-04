import { useEffect, useState } from "react";
import type { Movie } from "../../types/movie";
import css from "./App.module.css";
import toast from "react-hot-toast";
import fetchMovies from "../../services/movieService";
import SearchBar from "../SearchBar/SearchBar";
import MovieModal from "../MovieModal/MovieModal";
import MovieGrid from "../MovieGrid/MovieGrid";
import ErrorMessage from "../ErrorMessage/ErrorMessage";
import Loader from "../Loader/Loader";
import ReactPaginate from "react-paginate";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { MovieSearchResponse } from "../../services/movieService";

export default function App() {
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const [isModalOPen, setIsModalOpen] = useState(false);

  const isModalClose = () => {
    setIsModalOpen(false);
    setSelectedMovie(null);
  };

  const handleMovieSelect = (movie: Movie) => {
    setIsModalOpen(true);
    setSelectedMovie(movie);
  };

  const handleSearch = async (query: string) => {
    setQuery(query);
    setPage(1);
  };

  const { data, isLoading, error } = useQuery<MovieSearchResponse>({
    queryKey: ["movies", query, page],
    queryFn: () => fetchMovies(query, page),
    enabled: Boolean(query),
    placeholderData: keepPreviousData,
  });

  const movieList = data?.results ?? [];
  const totalPages = data?.total_pages ?? 0;

  useEffect(() => {
    if (query && data && movieList.length === 0 && !isLoading) {
      toast.error("No movies found for your request.");
    }
  });

  return (
    <div className={css.app}>
      {selectedMovie && isModalOPen && (
        <MovieModal movie={selectedMovie} onClose={isModalClose} />
      )}
      <SearchBar onSubmit={handleSearch} />
      {totalPages > 1 && (
        <ReactPaginate
          pageCount={totalPages}
          pageRangeDisplayed={5}
          marginPagesDisplayed={1}
          onPageChange={({ selected }) => setPage(selected + 1)}
          forcePage={page - 1}
          containerClassName={css.pagination}
          activeClassName={css.active}
          nextLabel="→"
          previousLabel="←"
        />
      )}
      {data && <MovieGrid movies={movieList} onSelect={handleMovieSelect} />}
      {isLoading && <Loader />}
      {error && <ErrorMessage />}
    </div>
  );
}
