import { useEffect, useState } from "react";
import type { Movie } from "../../types/movie";
import css from "./App.module.css";
import toast, { Toaster } from "react-hot-toast";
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
  const [isModalOpen, setIsModalOpen] = useState(false);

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

  const { data, isLoading, isError, isSuccess } = useQuery<MovieSearchResponse>(
    {
      queryKey: ["movies", query, page],
      queryFn: () => fetchMovies(query, page),
      enabled: Boolean(query),
      placeholderData: keepPreviousData,
    }
  );

  const movieList = data?.results ?? [];
  const totalPages = data?.total_pages ?? 0;

  useEffect(() => {
    if (query && data && movieList.length === 0 && !isLoading) {
      toast.error("No movies found for your request.");
    }
  }, [data, query, isLoading]);

  return (
    <div className={css.app}>
      {selectedMovie && isModalOpen && (
        <MovieModal movie={selectedMovie} onClose={isModalClose} />
      )}
      <SearchBar onSubmit={handleSearch} />
      {isSuccess && totalPages > 1 && (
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
      <Toaster position="top-center" />
      {data && <MovieGrid movies={movieList} onSelect={handleMovieSelect} />}
      {isLoading && <Loader />}
      {isError && <ErrorMessage />}
    </div>
  );
}
