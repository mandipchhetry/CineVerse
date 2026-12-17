import {
  BellIcon,
  MenuIcon,
  SearchIcon,
  TicketPlusIcon,
  XIcon,
} from "lucide-react";
import React, { useEffect, useState } from "react";
import { useClerk, UserButton, useUser } from "@clerk/clerk-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import toast from "react-hot-toast";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user } = useUser();
  const { openSignIn } = useClerk();
  const navigate = useNavigate();
  const location = useLocation();

  const { favoriteMovies } = useAppContext();

  // Scroll-aware background
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { path: "/", label: "Home" },
    { path: "/movies", label: "Movies" },
    { path: "#", label: "Theaters", comingSoon: true },
    { path: "#", label: "Releases", comingSoon: true },
  ];

  const isActive = (path) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path) && path !== "#";
  };

  return (
    <div
      className={`fixed top-0 left-0 z-50 w-full flex items-center justify-between px-6 md:px-16 lg:px-36 py-4 transition-all duration-300 ${
        scrolled
          ? "bg-[#0B0B14]/95 backdrop-blur-md shadow-lg shadow-black/20 border-b border-white/5"
          : "bg-transparent"
      }`}
    >
      {/* Logo */}
      <Link to="/" className="max-md:flex-1">
        <h1 className="text-2xl font-bold tracking-tight">
          Cine<span className="text-primary">Verse</span>
        </h1>
      </Link>

      {/* Nav Links */}
      <div
        className={`max-md:absolute max-md:top-0 max-md:left-0 max-md:font-medium max-md:text-lg z-50 flex flex-col md:flex-row items-center max-md:justify-center gap-8 md:gap-6 md:px-8 py-3 max-md:h-screen bg-[#0B0B14] md:bg-transparent overflow-hidden transition-[width] duration-300 ${
          isOpen ? "max-md:w-full" : "max-md:w-0"
        }`}
      >
        <XIcon
          className="md:hidden absolute top-6 right-6 w-6 h-6 cursor-pointer"
          onClick={() => setIsOpen(!isOpen)}
        />

        {navLinks.map((link) => (
          <Link
            key={link.label}
            onClick={(e) => {
              if (link.comingSoon) {
                e.preventDefault();
                toast("Coming Soon! 🚀", { icon: "🎬" });
              } else {
                scrollTo(0, 0);
              }
              setIsOpen(false);
            }}
            to={link.path}
            className={`relative text-sm font-medium transition-colors duration-200 ${
              isActive(link.path)
                ? "text-white"
                : "text-gray-400 hover:text-white"
            }`}
          >
            {link.label}
            {/* Active indicator dot */}
            {isActive(link.path) && (
              <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary" />
            )}
          </Link>
        ))}

        {favoriteMovies.length > 0 && (
          <Link
            onClick={() => {
              scrollTo(0, 0);
              setIsOpen(false);
            }}
            to="/favorite"
            className={`relative text-sm font-medium transition-colors duration-200 ${
              isActive("/favorite")
                ? "text-white"
                : "text-gray-400 hover:text-white"
            }`}
          >
            Favorites
            {isActive("/favorite") && (
              <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary" />
            )}
          </Link>
        )}
      </div>

      {/* Right Side */}
      <div>
        <div className="flex items-center gap-6">
          <SearchIcon className="max-md:hidden w-5 h-5 text-gray-400 hover:text-white cursor-pointer transition" />
          <BellIcon className="max-md:hidden w-5 h-5 text-gray-400 hover:text-white cursor-pointer transition" />

          {!user ? (
            <button
              onClick={openSignIn}
              className="px-5 py-1.5 sm:px-6 sm:py-2 bg-primary hover:bg-primary-dull transition rounded-full text-sm font-semibold cursor-pointer"
            >
              Sign In
            </button>
          ) : (
            <UserButton>
              <UserButton.MenuItems>
                <UserButton.Action
                  label="My Bookings"
                  labelIcon={<TicketPlusIcon width={15} />}
                  onClick={() => navigate("/my-bookings")}
                />
              </UserButton.MenuItems>
            </UserButton>
          )}
        </div>
      </div>

      <MenuIcon
        className="max-md:ml-4 md:hidden w-8 h-8 cursor-pointer"
        onClick={() => setIsOpen(true)}
      />
    </div>
  );
};

export default Navbar;
