import { useState, useRef } from "react";
import BlurCircle from "./BlurCircle";
import { dummyTrailers } from "../assets/assets";
import { ChevronLeftIcon, ChevronRightIcon, PlayCircleIcon } from "lucide-react";
import { useAppContext } from "../context/AppContext";
import useScrollReveal from "../hooks/useScrollReveal";

// Extract YouTube video ID from a standard watch URL
const getYouTubeId = (url) => {
  const match = url.match(/[?&]v=([^&]+)/);
  return match ? match[1] : null;
};

const TrailersSection = () => {
  const { shows } = useAppContext();
  const scrollRef = useRef(null);

  // Build trailers from shows with trailerKey, fallback to dummyTrailers
  const dynamicTrailers = shows
    .filter((s) => s.trailerKey)
    .map((s) => ({
      title: s.title,
      image: `https://img.youtube.com/vi/${s.trailerKey}/maxresdefault.jpg`,
      videoUrl: `https://www.youtube.com/watch?v=${s.trailerKey}`,
    }));

  const trailers = dynamicTrailers.length > 0 ? dynamicTrailers : dummyTrailers;
  const [currentTrailer, setCurrentTrailer] = useState(trailers?.[0] || null);

  if (!currentTrailer) return null;

  const videoId = getYouTubeId(currentTrailer.videoUrl);

  const scroll = (direction) => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({
        left: direction === "left" ? -300 : 300,
        behavior: "smooth",
      });
    }
  };

  const revealRef = useScrollReveal();

  return (
    <div ref={revealRef} className="px-6 md:px-16 lg:px-24 xl:px-44 py-20 overflow-hidden">
      {/* Section Title */}
      <div className="flex items-center gap-3 max-w-[960px] mx-auto mb-6 scroll-reveal-left">
        <div className="w-1 h-6 bg-accent rounded-full" />
        <h2 className="text-xl font-bold tracking-tight">Latest Trailers</h2>
      </div>

      {/* Player */}
      <div className="relative mt-4 flex justify-center scroll-reveal-scale">
        <BlurCircle top="-100px" right="-100px" />

        <div className="w-full max-w-[960px] aspect-video rounded-xl overflow-hidden bg-black ring-1 ring-white/10">
          {videoId ? (
            <iframe
              key={videoId}
              src={`https://www.youtube.com/embed/${videoId}?autoplay=0&rel=0&modestbranding=1`}
              title="Trailer"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full border-0"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-500">
              Trailer unavailable
            </div>
          )}
        </div>
      </div>

      {/* Thumbnails — Horizontal Scroll */}
      <div className="relative max-w-[960px] mx-auto mt-6">
        {/* Scroll Buttons */}
        <button
          onClick={() => scroll("left")}
          className="absolute -left-4 top-1/2 -translate-y-1/2 z-10 bg-black/70 hover:bg-black p-1.5 rounded-full text-white transition cursor-pointer hidden md:block"
        >
          <ChevronLeftIcon className="w-5 h-5" />
        </button>
        <button
          onClick={() => scroll("right")}
          className="absolute -right-4 top-1/2 -translate-y-1/2 z-10 bg-black/70 hover:bg-black p-1.5 rounded-full text-white transition cursor-pointer hidden md:block"
        >
          <ChevronRightIcon className="w-5 h-5" />
        </button>

        <div
          ref={scrollRef}
          className="flex gap-4 overflow-x-auto no-scroll pb-2"
        >
          {trailers.map((trailer, index) => {
            const isActive = trailer.videoUrl === currentTrailer.videoUrl;

            return (
              <div
                key={index}
                onClick={() => setCurrentTrailer(trailer)}
                className={`relative flex-shrink-0 w-48 md:w-56 cursor-pointer transition-all duration-300 hover:-translate-y-1 rounded-lg overflow-hidden ${
                  isActive
                    ? "ring-2 ring-primary shadow-lg shadow-primary/20"
                    : "ring-1 ring-white/10 opacity-70 hover:opacity-100"
                }`}
                role="button"
                tabIndex={0}
                aria-label="Play trailer"
                onKeyDown={(e) =>
                  e.key === "Enter" && setCurrentTrailer(trailer)
                }
              >
                <img
                  src={trailer.image}
                  alt={trailer.title || "Trailer thumbnail"}
                  className="w-full h-28 md:h-32 object-cover"
                />

                <PlayCircleIcon
                  strokeWidth={1.4}
                  className={`absolute top-1/2 left-1/2 w-8 h-8 text-white transform -translate-x-1/2 -translate-y-1/2 drop-shadow-lg ${
                    isActive ? "text-primary" : ""
                  }`}
                />

                {/* Movie title */}
                {trailer.title && (
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-2">
                    <p className="text-[11px] text-white font-medium truncate">
                      {trailer.title}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default TrailersSection;
