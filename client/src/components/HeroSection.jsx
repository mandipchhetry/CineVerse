import React, { useMemo } from 'react'
import { ArrowRight, PlayCircleIcon, CalendarIcon, ClockIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import timeFormat from '../lib/timeformat';

const HeroSection = () => {
  const navigate = useNavigate();
  const { shows, image_base_url } = useAppContext();

  // Use the first show dynamically, or fallback
  const featuredMovie = shows?.[0] || null;

  // Build background image URL
  const bgImage = featuredMovie
    ? `${image_base_url}${featuredMovie.backdrop_path}`
    : '/backgroundImage.png';

  // Generate floating particles (memoized so they don't re-render)
  const particles = useMemo(() =>
    Array.from({ length: 15 }, (_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      size: Math.random() * 3 + 2,
      duration: Math.random() * 10 + 8,
      delay: Math.random() * 8,
      opacity: Math.random() * 0.4 + 0.1,
    })), []
  );

  return (
    <div className="relative h-screen overflow-hidden">
      {/* Background Image with Ken Burns */}
      <div
        className="absolute inset-0 bg-cover bg-center animate-ken-burns"
        style={{ backgroundImage: `url("${bgImage}")` }}
      />

      {/* Gradient Overlays */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B14] via-[#0B0B14]/60 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#0B0B14]/80 to-transparent" />

      {/* Floating Particles */}
      {particles.map((p) => (
        <div
          key={p.id}
          className="particle"
          style={{
            left: p.left,
            bottom: '-10px',
            width: `${p.size}px`,
            height: `${p.size}px`,
            opacity: p.opacity,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}

      {/* Content */}
      <div className="relative flex flex-col items-start justify-end h-full gap-4 px-6 md:px-16 lg:px-36 pb-24">
        {featuredMovie ? (
          <>
            {/* Tagline */}
            {featuredMovie.tagline && (
              <p className="text-primary text-sm font-medium tracking-wider uppercase animate-fade-in-up">
                {featuredMovie.tagline}
              </p>
            )}

            {/* Title */}
            <h1 className="text-4xl md:text-[64px] md:leading-[1.1] font-bold max-w-2xl animate-fade-in-up-delay-1">
              {featuredMovie.title}
            </h1>

            {/* Meta Info */}
            <div className="flex items-center gap-4 text-gray-300 text-sm animate-fade-in-up-delay-1">
              {featuredMovie.genres && (
                <span>
                  {featuredMovie.genres
                    .slice(0, 3)
                    .map((g) => g.name)
                    .join(' • ')}
                </span>
              )}

              {featuredMovie.release_date && (
                <div className="flex items-center gap-1">
                  <CalendarIcon className="w-4 h-4" />
                  {new Date(featuredMovie.release_date).getFullYear()}
                </div>
              )}

              {featuredMovie.runtime && (
                <div className="flex items-center gap-1">
                  <ClockIcon className="w-4 h-4" />
                  {timeFormat(featuredMovie.runtime)}
                </div>
              )}
            </div>

            {/* Overview */}
            <p className="max-w-lg text-gray-300 text-sm leading-relaxed animate-fade-in-up-delay-2">
              {featuredMovie.overview?.slice(0, 180)}
              {featuredMovie.overview?.length > 180 ? '...' : ''}
            </p>

            {/* Buttons */}
            <div className="flex items-center gap-3 mt-2 animate-fade-in-up-delay-3">
              <button
                onClick={() => {
                  navigate(`/movies/${featuredMovie._id}`);
                  scrollTo(0, 0);
                }}
                className="flex items-center gap-2 px-7 py-3 text-sm bg-primary hover:bg-primary-dull transition rounded-full font-semibold cursor-pointer"
              >
                Book Tickets
                <ArrowRight className="w-4 h-4" />
              </button>

              {featuredMovie.trailerKey && (
                <button
                  onClick={() => {
                    navigate(`/movies/${featuredMovie._id}`);
                    scrollTo(0, 0);
                  }}
                  className="flex items-center gap-2 px-7 py-3 text-sm border border-white/30 hover:border-white/60 hover:bg-white/5 transition rounded-full font-semibold cursor-pointer"
                >
                  <PlayCircleIcon className="w-4 h-4" />
                  Watch Trailer
                </button>
              )}
            </div>
          </>
        ) : (
          <>
            {/* Fallback when shows haven't loaded */}
            <p className="text-primary text-sm font-medium tracking-wider uppercase animate-fade-in-up">
              Now Showing
            </p>
            <h1 className="text-4xl md:text-[64px] md:leading-[1.1] font-bold max-w-2xl animate-fade-in-up-delay-1">
              Discover Your Next Favorite Movie
            </h1>
            <p className="max-w-lg text-gray-300 text-sm leading-relaxed animate-fade-in-up-delay-2">
              Browse the latest blockbusters, book your seats, and enjoy
              a seamless cinema experience — all in one place.
            </p>
            <button
              onClick={() => navigate('/movies')}
              className="flex items-center gap-2 px-7 py-3 text-sm bg-primary hover:bg-primary-dull transition rounded-full font-semibold cursor-pointer animate-fade-in-up-delay-3"
            >
              Explore Movies
              <ArrowRight className="w-4 h-4" />
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default HeroSection;
