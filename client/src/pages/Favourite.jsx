import React from "react";
import { FilmIcon } from "lucide-react";
import { Link } from "react-router-dom";
import MovieCard from "../components/MovieCard";
import BlurCircle from "../components/BlurCircle";
import { useAppContext } from "../context/AppContext";


const Favourite = () => {
  const { favoriteMovies } = useAppContext()

  return favoriteMovies.length > 0 ? (
    <div className="px-6 md:px-16 lg:px-24 xl:px-44 pt-28 pb-20">

      <BlurCircle top="150px" left="0px" />
      <BlurCircle bottom="50px" right="50px" />

      <div className="flex items-center gap-3 mb-8">
        <div className="w-1 h-6 bg-primary rounded-full" />
        <h1 className="text-2xl font-bold tracking-tight text-white">Your Favourites</h1>
      </div>

      <div className="flex flex-wrap max-sm:justify-center gap-6">
        {favoriteMovies.map((movie) => (
          <MovieCard key={movie._id} movie={movie} />
        ))}
      </div>
    </div>
  ) : (
    <div className="flex flex-col items-center justify-center h-[70vh] gap-4 text-center px-6">
      <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
        <FilmIcon className="w-8 h-8 text-primary/50" />
      </div>
      <h2 className="text-xl font-bold">No Favourites Yet</h2>
      <p className="text-gray-500 text-sm max-w-sm">
        Movies you mark as favourite will appear here.
        Start exploring and save the ones you love!
      </p>
      <Link
        to="/movies"
        className="mt-2 px-8 py-2.5 rounded-full bg-primary font-semibold text-sm hover:bg-primary-dull transition"
      >
        Explore Movies
      </Link>
    </div>
  );
};

export default Favourite;
