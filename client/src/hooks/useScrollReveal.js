import { useEffect, useRef } from "react";

/**
 * Custom hook that applies scroll-reveal animations using Intersection Observer.
 * Adds the "revealed" class when elements scroll into the viewport.
 *
 * @param {string} selector - CSS class to observe (default: "scroll-reveal")
 * @param {number} threshold - Visibility threshold 0-1 (default: 0.15)
 */
const useScrollReveal = (selector = "scroll-reveal", threshold = 0.15) => {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Find all elements matching the selector within the container
    const elements = container.querySelectorAll(
      `.${selector}, .scroll-reveal-left, .scroll-reveal-scale, .stagger-children`
    );

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            observer.unobserve(entry.target); // Only animate once
          }
        });
      },
      { threshold, rootMargin: "0px 0px -50px 0px" }
    );

    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [selector, threshold]);

  return containerRef;
};

export default useScrollReveal;
