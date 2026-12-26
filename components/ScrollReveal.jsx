"use client";

import { useEffect, useRef, useState } from "react";

export default function ScrollReveal({
  children,
  delay = 0,
  direction = "clip",
  immediate = false,
  className = "",
}) {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (immediate) {
      const timer = setTimeout(() => setIsVisible(true), 60);
      return () => clearTimeout(timer);
    }

    const el = ref.current;
    if (!el) return;

    const checkInView = () => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight - 20) {
        setIsVisible(true);
        return true;
      }
      return false;
    };

    if (checkInView()) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
          setIsVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.02, rootMargin: "0px 0px 40px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [immediate]);

  const getClipStyle = () => {
    if (direction === "clip-center") {
      return {
        clipPath: isVisible ? "inset(0% 0% 0% 0%)" : "inset(0% 50% 0% 50%)",
        transitionProperty: "clip-path, transform, opacity",
        transitionDuration: "600ms",
        transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
        transitionDelay: `${delay}ms`,
      };
    }

    if (direction === "clip" || direction === "clip-up") {
      return {
        clipPath: isVisible ? "inset(0% 0% 0% 0%)" : "inset(100% 0% 0% 0%)",
        transitionProperty: "clip-path, transform, opacity",
        transitionDuration: "550ms",
        transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
        transitionDelay: `${delay}ms`,
      };
    }

    if (direction === "clip-down") {
      return {
        clipPath: isVisible ? "inset(0% 0% 0% 0%)" : "inset(0% 0% 100% 0%)",
        transitionProperty: "clip-path, transform, opacity",
        transitionDuration: "550ms",
        transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
        transitionDelay: `${delay}ms`,
      };
    }

    return {
      transitionDelay: `${delay}ms`,
    };
  };

  const hiddenTransform =
    direction === "left"
      ? "-translate-x-8"
      : direction === "right"
        ? "translate-x-8"
        : direction === "scale"
          ? "scale-95 translate-y-6"
          : direction.startsWith("clip")
            ? "translate-y-6"
            : "translate-y-10";

  return (
    <div ref={ref} className={className}>
      <div
        style={getClipStyle()}
        className={`transition-all duration-700 ease-out ${
          isVisible
            ? "translate-x-0 translate-y-0 scale-100 opacity-100"
            : `${hiddenTransform} opacity-0`
        }`}
      >
        {children}
      </div>
    </div>
  );
}
