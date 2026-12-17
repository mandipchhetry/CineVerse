import { ArrowRight } from "lucide-react";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import BlurCircle from "./BlurCircle";
import MovieCard from "./MovieCard";
import SkeletonCard from "./SkeletonCard";
import { useAppContext } from "../context/AppContext";
import useScrollReveal from "../hooks/useScrollReveal";

const GENRES = ["All", "Action", "Comedy", "Horror", "Sci-Fi", "Adventure", "Fantasy", "Thriller", "Drama"];

const FeaturedSection = () => {
  const navigate = useNavigate();
  const { shows } = useAppContext();
  const [activeGenre, setActiveGenre] = useState("All");

  // Genre name mapping for shorter display names
  const genreMap = {
    "Sci-Fi": "Science Fiction",
  };

  const filteredShows = activeGenre === "All"
    ? shows
    : shows.filter((show) =>
        show.genres?.some(
          (g) => g.name === activeGenre || g.name === (genreMap[activeGenre] || activeGenre)
        )
      );

  const scrollRef = useScrollReveal();

  return (
    <div ref={scrollRef} className="px-6 md:px-16 lg:px-24 xl:px-44 overflow-hidden">
      {/* Section Header */}
      <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between pt-20 pb-6 gap-4">
        <BlurCircle top="0" right="-80px" />

        <div className="flex items-center gap-3 scroll-reveal-left">
          <div className="w-1 h-6 bg-primary rounded-full" />
          <h2 className="text-xl font-bold tracking-tight">Now Showing</h2>
        </div>

        <button
          onClick={() => navigate("/movies")}
          className="group flex items-center gap-2 text-sm text-gray-400 hover:text-white cursor-pointer transition"
        >
          View All
          <ArrowRight className="group-hover:translate-x-1 transition w-4 h-4" />
        </button>
      </div>

      {/* Genre Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scroll pb-4">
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
      <div className="flex flex-wrap max-sm:justify-center gap-6 mt-6 stagger-children">
        {shows.length === 0
          ? // Skeleton loading
            Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
          : filteredShows.slice(0, 8).map((show) => (
              <MovieCard key={show._id} movie={show} />
            ))}
      </div>

      {filteredShows.length === 0 && shows.length > 0 && (
        <div className="text-center py-16 text-gray-500">
          <p className="text-lg">No movies found in "{activeGenre}"</p>
          <p className="text-sm mt-1">Try a different genre</p>
        </div>
      )}

      <div className="flex justify-center mt-16">
        <button
          onClick={() => {
            navigate("/movies");
            scrollTo(0, 0);
          }}
          className="group flex items-center gap-2 px-8 py-3 text-sm bg-white/5 hover:bg-primary border border-white/10 hover:border-primary transition-all rounded-full font-medium cursor-pointer"
        >
          Show More
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
        </button>
      </div>
    </div>
  );
};

export default FeaturedSection;
