import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { useRef, useCallback, useEffect } from "react";
import type { TeamMember } from "@/data/teamMembers";
import { usePerformanceMode } from "@/hooks/usePerformanceMode";

interface TeamMemberCardProps {
  member: TeamMember;
  index: number;
  variant?: "default" | "featured";
}

/**
 * TeamMemberCard Component
 *
 * Where it runs: Team Grid inside `src/pages/Index.tsx` (`#team`).
 * How it works:
 *  - Uses `requestAnimationFrame` + direct GPU DOM transforms (`perspective(1000px) rotateX/Y`)
 *    instead of React `setState` so pointer hover tilt and dynamic spotlight glare run at native
 *    display refresh rates (60/120/144Hz) with zero React re-renders.
 *  - Automatically disables 3D tilt on touch/low-power devices via `usePerformanceMode()`.
 */
const TeamMemberCard = ({ member, index, variant = "default" }: TeamMemberCardProps) => {
  const isFeatured = variant === "featured";
  const cardRef = useRef<HTMLAnchorElement>(null);
  const shineRef = useRef<HTMLDivElement>(null);
  const orbRef = useRef<HTMLDivElement>(null);
  const footerRef = useRef<HTMLDivElement>(null);
  const arrowRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);

  const perfLevel = usePerformanceMode();
  const enableTilt = perfLevel === "high" || perfLevel === "medium";

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>) => {
      if (!enableTilt) return;
      const card = cardRef.current;
      if (!card) return;

      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const rotateX = (y - rect.height / 2) / 10;
      const rotateY = (rect.width / 2 - x) / 10;

      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        card.style.transition = "transform 0.1s ease-out";
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;

        if (shineRef.current) {
          shineRef.current.style.background = `radial-gradient(circle at ${50 + rotateY * 3}% ${50 + rotateX * 3}%, rgba(255,255,255,0.15), transparent 50%)`;
        }
        if (orbRef.current) {
          orbRef.current.style.boxShadow =
            "0 25px 50px -12px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.2)";
        }
      });
    },
    [enableTilt]
  );

  const handleMouseLeave = useCallback(() => {
    const card = cardRef.current;
    if (!card) return;

    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      card.style.transition = "transform 0.3s ease-out";
      card.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)";
      if (orbRef.current) {
        orbRef.current.style.boxShadow = "";
      }
    });
  }, []);

  return (
    <Link
      ref={cardRef}
      to={`/team/${member.id}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`group block relative overflow-hidden rounded-2xl sm:rounded-3xl glass glow-border opacity-0 animate-fade-up active:scale-[0.98] stagger-${Math.min(index + 1, 5)} ${
        isFeatured ? "row-span-2" : ""
      }`}
      style={{
        transformStyle: enableTilt ? "preserve-3d" : undefined,
        willChange: enableTilt ? "transform" : undefined,
      }}
    >
      {/* Gradient background on hover */}
      <div className={`absolute inset-0 bg-gradient-to-br ${member.gradient} opacity-0 group-hover:opacity-20 transition-opacity duration-500`} />

      {/* Dynamic pointer-tracking spotlight glare */}
      {enableTilt && (
        <div
          ref={shineRef}
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        />
      )}

      <div className="relative p-3.5 sm:p-4 md:p-5 lg:p-6 flex flex-col min-h-[185px] sm:h-[220px] md:h-[280px] lg:h-[300px] xl:h-[320px]">
        {/* Floating orb with initials */}
        <div className="flex-1 flex items-center justify-center relative py-2">
          {/* Glow effect behind orb */}
          <div className={`absolute w-16 sm:w-20 md:w-28 lg:w-32 h-16 sm:h-20 md:h-28 lg:h-32 ${member.iconBg} rounded-full blur-2xl md:blur-3xl opacity-25 group-hover:opacity-50 transition-opacity duration-500`} />

          {/* Main orb with 3D Z-elevation */}
          <div
            ref={orbRef}
            className={`relative w-14 h-14 sm:w-18 sm:h-18 md:w-24 md:h-24 lg:w-28 lg:h-28 xl:w-32 xl:h-32 rounded-full ${member.iconBg} flex items-center justify-center text-white text-base sm:text-xl md:text-2xl lg:text-3xl font-display font-bold shadow-2xl group-hover:scale-110 transition-all duration-500`}
            style={{
              transform: enableTilt ? "translateZ(40px)" : undefined,
            }}
          >
            {member.initials || member.name.split(" ").map((n) => n[0]).join("")}
          </div>
        </div>

        <div
          ref={footerRef}
          className="relative mt-auto pt-2 md:pt-3 lg:pt-4 flex items-end justify-between gap-2"
          style={{ transform: enableTilt ? "translateZ(20px)" : undefined }}
        >
          <div className="flex-1 min-w-0">
            <h3 className="font-display text-xs sm:text-sm md:text-base lg:text-lg font-semibold text-foreground mb-0.5 leading-tight">
              {member.name}
            </h3>
            <p className="text-[11px] sm:text-xs md:text-xs lg:text-sm text-muted-foreground leading-snug line-clamp-1 lg:line-clamp-2">
              {member.role}
            </p>
          </div>

          {/* Arrow button */}
          <div
            ref={arrowRef}
            className={`flex-shrink-0 w-7 h-7 sm:w-8 sm:h-8 lg:w-10 lg:h-10 rounded-full ${member.iconBg} flex items-center justify-center group-hover:scale-110 group-hover:rotate-12 transition-all duration-300 shadow-lg`}
            style={{ transform: enableTilt ? "translateZ(30px)" : undefined }}
          >
            <ArrowUpRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 lg:w-4 lg:h-4 text-white" strokeWidth={2.5} />
          </div>
        </div>
      </div>
    </Link>
  );
};

export default TeamMemberCard;
