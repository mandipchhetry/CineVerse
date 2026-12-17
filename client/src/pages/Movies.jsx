import React, { useState } from "react";
import { SearchIcon, XIcon } from "lucide-react";
import MovieCard from "../components/MovieCard";
import SkeletonCard from "../components/SkeletonCard";
import BlurCircle from "../components/BlurCircle";
import { useAppContext } from "../context/AppContext";

const GENRES = ["All", "Action", "Comedy", "Horror", "Sci-Fi", "Adventure", "Fantasy", "Thriller", "Drama", "Family", "Crime"];

const Movies = () => {
  const { shows } = useAppContext();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeGenre, setActiveGenre] = useState("All");

  const genreMap = {
    "Sci-Fi": "Science Fiction",
  };

  // Filter by search + genre
  const filteredShows = shows.filter((show) => {
    const matchesSearch = show.title
      ?.toLowerCase()
      .includes(searchQuery.toLowerCase());

    const matchesGenre =
      activeGenre === "All" ||
      show.genres?.some(
        (g) => g.name === activeGenre || g.name === (genreMap[activeGenre] || activeGenre)
      );

    return matchesSearch && matchesGenre;
  });

  return (
    <div className="px-6 md:px-16 lg:px-24 xl:px-44 pt-28 pb-20">
      <BlurCircle top="150px" left="0px" />
      <BlurCircle bottom="50px" right="50px" />

      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-3">
          <div className="w-1 h-6 bg-primary rounded-full" />
          <h1 className="text-2xl font-bold tracking-tight text-white">Now Showing</h1>
        </div>

        {/* Search Bar */}
        <div className="relative w-full md:w-80">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search movies..."
            className="w-full pl-10 pr-10 py-2.5 text-sm bg-surface-light border border-white/10 rounded-full text-white placeholder:text-gray-500 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white cursor-pointer"
            >
              <XIcon className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Genre Filters */}
      <div className="flex items-center gap-2 overflow-x-auto no-scroll pb-6">
        {GENRES.map((genre) => (
          <button
            key={genre}
            onClick={() => setActiveGenre(genre)}
            className={`px-4 py-1.5 text-xs font-medium rounded-full transition whitespace-nowrap cursor-pointer ${
              activeGenre === genre
                ? "bg-primary text-white"
                : "bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white border border-white/10"
            }`}
          >
            {genre}
          </button>
        ))}
      </div>

      {/* Movie Grid */}
      <div className="flex flex-wrap max-sm:justify-center gap-6">
        {shows.length === 0
          ? Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)
          : filteredShows.map((movie) => (
              <MovieCard key={movie._id} movie={movie} />
            ))}
      </div>

      {/* Empty State */}
      {filteredShows.length === 0 && shows.length > 0 && (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <SearchIcon className="w-8 h-8 text-primary/50" />
          </div>
          <h3 className="text-lg font-semibold mb-1">No movies found</h3>
          <p className="text-gray-500 text-sm max-w-sm">
            {searchQuery
              ? `No results for "${searchQuery}"`
              : `No movies in the "${activeGenre}" genre`}
          </p>
          <button
            onClick={() => {
              setSearchQuery("");
              setActiveGenre("All");
            }}
            className="mt-4 text-primary text-sm hover:underline cursor-pointer"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
};

export default Movies;
