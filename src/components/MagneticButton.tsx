import { useRef, ReactNode, useCallback, useEffect } from "react";
import { usePerformanceMode } from "@/hooks/usePerformanceMode";

interface MagneticButtonProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  strength?: number;
}

/**
 * MagneticButton Component
 *
 * Where it runs: Hero CTAs (`Index.tsx`) and action buttons across Team Profile & 404 pages.
 * How it works:
 *  - On high/medium desktop devices, calculates cursor offset relative to element center and
 *    applies hardware-accelerated `translate3d` directly to the DOM node inside `requestAnimationFrame`
 *    (0 React re-renders during mouse movement).
 *  - On touch / low-perf devices (`low` / `minimal`), uses lightweight CSS tap feedback (`active:scale-[0.98]`).
 *  - Automatically distinguishes standalone button mode (`onClick` set -> `<button type="button">`)
 *    from wrapper mode around `<Button>`/`<Link>` so interactive elements are never nested.
 */
const MagneticButton = ({
  children,
  className = "",
  onClick,
  strength = 0.3,
}: MagneticButtonProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const perfLevel = usePerformanceMode();

  const isStandaloneButton = typeof onClick === "function";
  const isReducedPerf = perfLevel === "minimal" || perfLevel === "low";

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (isReducedPerf) return;
      const element = ref.current;
      if (!element) return;

      const rect = element.getBoundingClientRect();
      const x = (e.clientX - (rect.left + rect.width / 2)) * strength;
      const y = (e.clientY - (rect.top + rect.height / 2)) * strength;

      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        element.style.transition = "none";
        element.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      });
    },
    [isReducedPerf, strength]
  );

  const handleMouseLeave = useCallback(() => {
    const element = ref.current;
    if (!element) return;

    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      element.style.transition = "transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)";
      element.style.transform = "translate3d(0px, 0px, 0)";
    });
  }, []);

  // Touch / low-power devices receive crisp CSS press feedback with zero JS listener overhead
  if (isReducedPerf) {
    if (isStandaloneButton) {
      return (
        <button
          type="button"
          onClick={onClick}
          className={`transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98] ${className}`}
        >
          {children}
        </button>
      );
    }

    return (
      <div className={`inline-block transition-transform duration-200 active:scale-[0.98] ${className}`}>
        {children}
      </div>
    );
  }

  if (isStandaloneButton) {
    return (
      <div
        ref={ref}
        data-magnetic
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="inline-block"
        style={{
          transform: "translate3d(0px, 0px, 0)",
          willChange: "transform",
        }}
      >
        <button type="button" onClick={onClick} className={className}>
          {children}
        </button>
      </div>
    );
  }

  return (
    <div
      ref={ref}
      data-magnetic
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`inline-block ${className}`}
      style={{
        transform: "translate3d(0px, 0px, 0)",
        willChange: "transform",
      }}
    >
      {children}
    </div>
  );
};

export default MagneticButton;
