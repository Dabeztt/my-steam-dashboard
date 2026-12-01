"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";

type Variant = "fadeUp" | "fadeIn" | "slideLeft" | "slideRight" | "scaleUp" | "blur";

interface AnimateInProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  variant?: Variant;
  once?: boolean;
}

const hiddenStyles: Record<Variant, React.CSSProperties> = {
  fadeUp:     { opacity: 0, transform: "translateY(24px)" },
  fadeIn:     { opacity: 0 },
  slideLeft:  { opacity: 0, transform: "translateX(-32px)" },
  slideRight: { opacity: 0, transform: "translateX(32px)" },
  scaleUp:    { opacity: 0, transform: "scale(0.92)" },
  blur:       { opacity: 0, filter: "blur(8px)" },
};

const visibleStyle: React.CSSProperties = {
  opacity: 1,
  transform: "none",
  filter: "none",
};

export default function AnimateIn({
  children,
  className = "",
  delay = 0,
  duration = 500,
  variant = "fadeUp",
  once = true,
}: AnimateInProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      const raf = requestAnimationFrame(() => setIsVisible(true));
      return () => cancelAnimationFrame(raf);
    }

    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          if (once) observer.unobserve(el);
        } else if (!once) {
          setIsVisible(false);
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [once]);

  const baseStyle: React.CSSProperties = {
    transition: `opacity ${duration}ms cubic-bezier(.16,1,.3,1) ${delay}ms, transform ${duration}ms cubic-bezier(.16,1,.3,1) ${delay}ms, filter ${duration}ms cubic-bezier(.16,1,.3,1) ${delay}ms`,
    willChange: "opacity, transform, filter",
  };

  return (
    <div
      ref={ref}
      className={className}
      style={{ ...baseStyle, ...(isVisible ? visibleStyle : hiddenStyles[variant]) }}
    >
      {children}
    </div>
  );
}
