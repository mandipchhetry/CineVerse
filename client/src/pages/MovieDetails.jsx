import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Heart, LinkIcon, PlayCircleIcon, StarIcon, X } from "lucide-react";
import BlurCircle from "../components/BlurCircle";
import timeFormat from "../lib/timeformat";
import DateSelect from "../components/DateSelect";
import MovieCard from "../components/MovieCard";
import Loading from "../components/Loading";
import { useAppContext } from "../context/AppContext";
import ReactPlayer from "react-player";

const MovieDetails = () => {

  const navigate = useNavigate()
  const { id } = useParams();
  const [show, setShow] = useState(null);
  const [showTrailer, setShowTrailer] = useState(false);

  const { shows, axios, getToken, user, fetchFavoriteMovies, favoriteMovies, image_base_url } = useAppContext()
  const getShow = async () => {
    try {
      const { data } = await axios.get(`/api/show/${id}`)
      if (data.success) {
        setShow(data)
      }
    } catch (error) {
      console.log(error)
    }
  };

  const handleFavorite = async () => {
    try {
      if (!user) return toast.error("Please Sign In")
      const { data } = await axios.post(`/api/user/update-favorite`, { movieId: id }, {
        headers: {
          Authorization: `Bearer ${await getToken()}`
        }
      })
      if (data.success) {
        fetchFavoriteMovies()
        toast.success(data.message)
      }
    } catch (error) {
      console.log(error)
    }
  }

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success("Link copied to clipboard!");
  };

  useEffect(() => {
    getShow();
  }, [id]);

  if (!show) {
    return <Loading />;
  }

  return show ? (
    <div className="px-6 md:px-16 lg:px-40 pt-30 md:pt-50">
      <div className="flex flex-col md:flex-row gap-8 max-w-6xl mx-auto animate-fade-in-up">
        {/* Poster */}
        <div className="relative flex-shrink-0">
          <img
            src={image_base_url + show.movie.poster_path}
            alt={show.movie.title}
            className="max-md:mx-auto rounded-xl h-104 max-w-70 object-cover ring-1 ring-white/10 shadow-2xl shadow-primary/10"
          />
        </div>

        {/* Details */}
        <div className="relative flex flex-col gap-3">
          <BlurCircle top="-100px" left="-100px" />

          {/* Language tag */}
          <p className="text-primary text-xs font-semibold tracking-widest uppercase">ENGLISH</p>

          {/* Tagline */}
          {show.movie.tagline && (
            <p className="text-gray-400 text-sm italic">"{show.movie.tagline}"</p>
          )}

          {/* Title */}
          <h1 className="text-3xl md:text-4xl font-bold max-w-96 text-balance leading-tight">
            {show.movie.title}
          </h1>

          {/* Rating */}
          <div className="flex items-center gap-2 text-gray-300">
            <StarIcon className="w-5 h-5 text-yellow-400 fill-yellow-400" />
            <span className="font-medium">
              {show.movie.vote_average?.toFixed(1) ?? "N/A"}
            </span>
            <span className="text-gray-500 text-sm">User Rating</span>
          </div>

          {/* Overview */}
          <p className="text-gray-400 mt-2 text-sm leading-relaxed max-w-xl">
            {show.movie.overview}
          </p>

          {/* Runtime & Genres */}
          <p className="text-gray-500 text-sm">
            {timeFormat(show.movie.runtime)} •{" "}
            {show.movie.genres?.map((genre) => genre.name).join(", ")}
          </p>

          {/* Action Buttons */}
          <div className="flex items-center flex-wrap gap-3 mt-4">
            {/* Watch Trailer */}
            {show.movie.trailerKey && (
              <button
                onClick={() => setShowTrailer(true)}
                className="flex items-center gap-2 px-6 py-2.5 text-sm border border-white/20 hover:border-white/40 hover:bg-white/5 transition rounded-full font-medium cursor-pointer active:scale-95"
              >
                <PlayCircleIcon className="w-5 h-5" />
                Watch Trailer
              </button>
            )}

            {/* Buy Tickets */}
            <a
              href="#dateSelect"
              className="px-8 py-2.5 text-sm bg-primary hover:bg-primary-dull transition rounded-full font-semibold cursor-pointer active:scale-95"
            >
              Buy Tickets
            </a>

            {/* Favorite */}
            <button onClick={handleFavorite} className="bg-white/5 border border-white/10 hover:border-primary/50 p-2.5 rounded-full transition cursor-pointer active:scale-95">
              <Heart className={`w-5 h-5 ${favoriteMovies.find((movie) => movie._id === id) ? "fill-primary text-primary" : ""}`} />
            </button>

            {/* Share */}
            <button onClick={handleShare} className="bg-white/5 border border-white/10 hover:border-primary/50 p-2.5 rounded-full transition cursor-pointer active:scale-95">
              <LinkIcon className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Cast Section */}
      <div className="mt-20">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-1 h-5 bg-accent rounded-full" />
          <h3 className="text-lg font-bold">Your Favorite Cast</h3>
        </div>

        <div className="overflow-x-auto no-scrollbar pb-4">
          <div className="flex items-center gap-5 w-max px-1">
            {show.movie.casts?.slice(0, 12).map((cast, index) => (
              <div
                key={index}
                className="flex flex-col items-center text-center min-w-20 group"
              >
                <img
                  src={image_base_url + cast.profile_path}
                  alt={cast.name}
                  className="rounded-full h-20 w-20 aspect-square object-cover ring-2 ring-transparent group-hover:ring-primary/50 transition"
                />
                <p className="mt-2 text-xs text-gray-400 group-hover:text-white transition">{cast.name}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <DateSelect dateTime={show.dateTime} id={id} />

      {/* Similar Movies */}
      <div className="mt-20">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-1 h-5 bg-primary rounded-full" />
          <h3 className="text-lg font-bold">You May Also Like</h3>
        </div>

        <div className="flex flex-wrap max-sm:justify-center gap-6">
          {shows.slice(0, 4).map((movie, index) => (
            <MovieCard key={movie._id || index} movie={movie} />
          ))}
        </div>
      </div>

      <div className="flex justify-center mt-16 mb-8">
        <button onClick={() => { navigate('/movies'); scrollTo(0, 0) }} className="group flex items-center gap-2 px-8 py-3 text-sm bg-white/5 hover:bg-primary border border-white/10 hover:border-primary transition-all rounded-full font-medium cursor-pointer">
          Show More
        </button>
      </div>

      {/* Trailer Modal */}
      {showTrailer && show.movie.trailerKey && (
        <div
          onClick={() => setShowTrailer(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl mx-4 aspect-video rounded-xl overflow-hidden shadow-2xl ring-1 ring-white/10"
          >
            <button
              onClick={() => setShowTrailer(false)}
              className="absolute top-3 right-3 z-10 bg-black/60 hover:bg-black text-white rounded-full p-1 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <ReactPlayer
              url={`https://www.youtube.com/watch?v=${show.movie.trailerKey}`}
              playing
              controls
              width="100%"
              height="100%"
            />
          </div>
        </div>
      )}
    </div>
  ) : (<Loading />);
};

export default MovieDetails;
