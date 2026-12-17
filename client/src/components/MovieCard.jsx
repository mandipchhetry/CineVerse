import { StarIcon } from "lucide-react";
import React from "react";
import { useNavigate } from "react-router-dom";
import timeFormat from "../lib/timeformat";
import { useAppContext } from "../context/AppContext";

const MovieCard = ({ movie }) => {
  const { image_base_url } = useAppContext();
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/movies/${movie._id}`);
    scrollTo(0, 0);
  };

  return (
    <div
      className="group relative flex flex-col w-56 rounded-2xl overflow-hidden bg-surface-light hover:-translate-y-2 transition-all duration-400 cursor-pointer shadow-lg shadow-black/20 hover:shadow-primary/20"
      onClick={handleClick}
    >
      {/* Poster Image */}
      <div className="relative overflow-hidden">
        <img
          src={image_base_url + movie.poster_path}
          alt={movie.title}
          loading="lazy"
          className="w-full h-80 object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Rating Badge (top-right) */}
        <div className="absolute top-2 right-2 flex items-center gap-1 bg-black/70 backdrop-blur-sm text-yellow-400 text-xs font-semibold px-2 py-1 rounded-full">
          <StarIcon className="w-3 h-3 fill-yellow-400" />
          {movie.vote_average.toFixed(1)}
        </div>

        {/* Genre Pills (top-left) */}
        <div className="absolute top-2 left-2 flex flex-wrap gap-1">
          {movie.genres?.slice(0, 2).map((genre) => (
            <span
              key={genre.id || genre.name}
              className="bg-primary/80 backdrop-blur-sm text-white text-[10px] font-medium px-2 py-0.5 rounded-full"
            >
              {genre.name}
            </span>
          ))}
        </div>

        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-6">
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleClick();
            }}
            className="px-6 py-2 text-xs bg-primary hover:bg-primary-dull transition rounded-full font-semibold tracking-wide transform translate-y-4 group-hover:translate-y-0 transition-all duration-300"
          >
            Book Now
          </button>
        </div>
      </div>

      {/* Info Section */}
      <div className="p-3 flex flex-col gap-1">
        <p className="font-semibold text-sm truncate">{movie.title}</p>
        <p className="text-xs text-gray-400 truncate">
          {new Date(movie.release_date).getFullYear()} •{" "}
          {movie.genres
            ?.slice(0, 2)
            .map((genre) => genre.name)
            .join(" · ")}
          {" "}• {timeFormat(movie.runtime)}
        </p>
      </div>
    </div>
  );
};

export default MovieCard;
