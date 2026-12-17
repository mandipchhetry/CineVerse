import React, { useEffect, useRef, useState } from "react";
import { FilmIcon, UsersIcon, MapPinIcon, StarIcon } from "lucide-react";

const stats = [
  { icon: FilmIcon, value: 500, suffix: "+", label: "Movies" },
  { icon: UsersIcon, value: 10, suffix: "K+", label: "Happy Users" },
  { icon: MapPinIcon, value: 50, suffix: "+", label: "Theaters" },
  { icon: StarIcon, value: 4.8, suffix: "", label: "Avg Rating", isDecimal: true },
];

// Animated counter component
const Counter = ({ target, suffix = "", isDecimal = false, triggered }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!triggered) return;

    const duration = 2000; // ms
    const steps = 60;
    const increment = target / steps;
    let current = 0;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      current += increment;
      if (step >= steps) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(isDecimal ? parseFloat(current.toFixed(1)) : Math.floor(current));
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [triggered, target, isDecimal]);

  return (
    <span className="text-2xl md:text-3xl font-bold text-white">
      {isDecimal ? count.toFixed(1) : count}
      {suffix}
    </span>
  );
};

const StatsStrip = () => {
  const ref = useRef(null);
  const [triggered, setTriggered] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTriggered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className="relative overflow-hidden border-y border-white/5 bg-surface/80 backdrop-blur-sm"
    >
      {/* Gradient edges */}
      <div className="absolute left-0 top-0 bottom-0 w-20 bg-gradient-to-r from-[#0B0B14] to-transparent z-10" />
      <div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-[#0B0B14] to-transparent z-10" />

      <div className="flex items-center justify-center gap-8 md:gap-20 py-8 md:py-10 px-6">
        {stats.map((stat, index) => (
          <div key={index} className="flex flex-col items-center gap-1 min-w-[80px]">
            <stat.icon className="w-5 h-5 text-primary mb-1" />
            <Counter
              target={stat.value}
              suffix={stat.suffix}
              isDecimal={stat.isDecimal}
              triggered={triggered}
            />
            <span className="text-xs text-gray-500 tracking-wide">{stat.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StatsStrip;
