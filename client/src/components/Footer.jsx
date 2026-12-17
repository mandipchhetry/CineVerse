import React from "react";
import { GithubIcon, TwitterIcon, InstagramIcon } from "lucide-react";

const Footer = () => {
  return (
    <footer className="relative bg-surface text-gray-400 px-6 md:px-16 lg:px-24 xl:px-44 pt-16 pb-8 noise-overlay">
      <div className="relative z-10 flex flex-col md:flex-row gap-12">

        {/* Brand Section */}
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-white mb-4 tracking-tight">
            Cine<span className="text-primary">Verse</span>
          </h1>

          <p className="text-sm leading-relaxed max-w-md">
            Your one-stop destination for booking movie tickets online.
            Browse the latest showtimes, pick your perfect seats, and
            enjoy a seamless cinema experience — all from one place.
          </p>

          <div className="flex items-center gap-4 mt-6">
            <a href="#" className="p-2 rounded-full bg-white/5 hover:bg-primary/20 hover:text-primary transition" aria-label="GitHub">
              <GithubIcon className="w-5 h-5" />
            </a>
            <a href="#" className="p-2 rounded-full bg-white/5 hover:bg-primary/20 hover:text-primary transition" aria-label="Twitter">
              <TwitterIcon className="w-5 h-5" />
            </a>
            <a href="#" className="p-2 rounded-full bg-white/5 hover:bg-primary/20 hover:text-primary transition" aria-label="Instagram">
              <InstagramIcon className="w-5 h-5" />
            </a>
          </div>
        </div>

        {/* Links Section */}
        <div className="flex-1 flex flex-wrap items-start md:justify-end gap-20 md:gap-32">

          {/* Quick Links */}
          <div>
            <h2 className="font-semibold mb-5 text-white text-sm tracking-wider uppercase">Quick Links</h2>
            <ul className="text-sm space-y-3">
              <li><a href="/" className="hover:text-primary transition">Home</a></li>
              <li><a href="/movies" className="hover:text-primary transition">Movies</a></li>
              <li><a href="/my-bookings" className="hover:text-primary transition">My Bookings</a></li>
              <li><a href="/favorite" className="hover:text-primary transition">Favorites</a></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h2 className="font-semibold mb-5 text-white text-sm tracking-wider uppercase">Support</h2>
            <ul className="text-sm space-y-3">
              <li><a href="#" className="hover:text-primary transition">Help Center</a></li>
              <li><a href="#" className="hover:text-primary transition">Terms of Service</a></li>
              <li><a href="#" className="hover:text-primary transition">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-primary transition">FAQ</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h2 className="font-semibold mb-5 text-white text-sm tracking-wider uppercase">Contact</h2>
            <ul className="text-sm space-y-3">
              <li className="text-gray-400">hello@cineverse.com</li>
              <li className="text-gray-400">+1 (555) 123-4567</li>
              <li><a href="#" className="hover:text-primary transition">About Us</a></li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="relative z-10 border-t border-white/10 mt-12 pt-6 flex flex-col sm:flex-row justify-between items-center text-xs text-gray-500">
        <span>© {new Date().getFullYear()} CineVerse. All rights reserved.</span>
        <span className="mt-2 sm:mt-0">Built with ❤️ for movie lovers</span>
      </div>
    </footer>
  );
};

export default Footer;
