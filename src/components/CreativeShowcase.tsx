/**
 * Creative Showcase — Proven Metrics & Editorial Client Ledger
 *
 * Where it runs: Rendered inside `TeamMemberProfile.tsx` for studio creatives.
 * How it works:
 *  1. Displays the 4 core delivery metrics with IntersectionObserver-triggered `AnimatedNumber`.
 *  2. Replaces conventional symmetric star-rating boxes with a Precision-Dark 12-column
 *     editorial stage: a spotlight-tracked pull-quote canvas on the left (using `rAF` CSS vars)
 *     paired with a 3-row interactive studio cue ledger (`01`–`03`) on the right.
 *  3. Auto-cycles engagements gently every 7.5s, pausing cleanly on pointer hover/focus, and
 *     crossfades quote transitions with GPU-composited `<AnimatePresence>`.
 */
import { TrendingUp, Award, Clock, Users, ArrowLeft, ArrowRight, Globe } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";

interface CreativeShowcaseProps {
  gradient: string;
  iconBg: string;
}

interface ClientReview {
  id: string;
  quote: string;
  project: string;
  discipline: string;
  outcome: string;
  location: string;
  client: string;
}

const CLIENT_REVIEWS: ClientReview[] = [
  {
    id: "01",
    quote:
      "His editing skills are next level and he is a very fast worker. He is better than a lot of people on here. Highly recommend!",
    project: "TikTok Content Package",
    discipline: "Short-Form Retention",
    outcome: "48h Turnaround",
    location: "London, UK",
    client: "Social Media Agency",
  },
  {
    id: "02",
    quote:
      "Outstanding work! The motion graphics exceeded our expectations. Very responsive, patient, and delivered ahead of schedule. Already booked for our next campaign.",
    project: "Brand Commercial",
    discipline: "Motion & Visual Identity",
    outcome: "Multi-Campaign Partner",
    location: "Singapore",
    client: "Marketing Director",
  },
  {
    id: "03",
    quote:
      "Exceptional quality and professionalism. The cinematic editing transformed our raw footage into something truly remarkable. A true creative partner.",
    project: "Documentary Series",
    discipline: "Long-Form Narrative",
    outcome: "Broadcast Grade",
    location: "New York, USA",
    client: "Production Studio",
  },
];

const ROTATION_INTERVAL_MS = 7500;

// Animated counter component
const AnimatedNumber = ({ value, suffix = "", delay = 0 }: { value: number; suffix?: string; delay?: number }) => {
  const [count, setCount] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          timeoutId = setTimeout(() => setIsVisible(true), delay);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => {
      observer.disconnect();
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [delay]);

  useEffect(() => {
    if (!isVisible) return;
    const duration = 2000;
    const steps = 60;
    let step = 0;
    const timer = setInterval(() => {
      step++;
      const progress = step / steps;
      const eased = 1 - Math.pow(1 - progress, 4);
      setCount(Math.floor(value * eased));
      if (step >= steps) {
        clearInterval(timer);
        setCount(value);
      }
    }, duration / steps);
    return () => clearInterval(timer);
  }, [isVisible, value]);

  return <span ref={ref}>{count}{suffix}</span>;
};

const CreativeShowcase = ({ gradient, iconBg }: CreativeShowcaseProps) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);

  const stats = [
    { value: 500, suffix: "+", label: "Videos Delivered", icon: TrendingUp, color: "from-purple-500 to-pink-500" },
    { value: 100, suffix: "+", label: "Global Clients", icon: Users, color: "from-cyan-500 to-blue-500" },
    { value: 5, suffix: "+", label: "Years Experience", icon: Award, color: "from-amber-500 to-orange-500" },
    { value: 48, suffix: "h", label: "Fast Turnaround", icon: Clock, color: "from-emerald-500 to-teal-500" },
  ];

  // Auto-cycle testimonials gently when not hovered or interacted with
  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % CLIENT_REVIEWS.length);
    }, ROTATION_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  // Pointer spotlight tracking via CSS custom properties (rAF-throttled, zero React re-renders)
  const handleStagePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (!el || e.pointerType !== "mouse") return;
    const clientX = e.clientX;
    const clientY = e.clientY;

    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      const rect = el.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      el.style.setProperty("--mx", `${x.toFixed(1)}px`);
      el.style.setProperty("--my", `${y.toFixed(1)}px`);
    });
  }, []);

  const handlePrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + CLIENT_REVIEWS.length) % CLIENT_REVIEWS.length);
  }, []);

  const handleNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % CLIENT_REVIEWS.length);
  }, []);

  const activeReview = CLIENT_REVIEWS[activeIndex];

  return (
    <section className="py-14 md:py-28 relative overflow-hidden">
      {/* Ambient accent wash */}
      <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] sm:w-[500px] h-[350px] sm:h-[500px] bg-gradient-to-br ${gradient} rounded-full blur-[200px] opacity-[0.06]`} />
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-purple-500/15 to-transparent" />

      <div className="container mx-auto max-w-7xl px-4 sm:px-6">
        {/* Track Record Header */}
        <div className="text-center mb-10 md:mb-16 opacity-0 animate-fade-up">
          <div className="inline-flex items-center gap-3 mb-3 sm:mb-4">
            <div className={`h-px w-8 sm:w-12 bg-gradient-to-r ${gradient}`} />
            <span className="text-xs sm:text-sm uppercase tracking-[0.2em] text-muted-foreground font-medium">Track Record</span>
            <div className={`h-px w-8 sm:w-12 bg-gradient-to-l ${gradient}`} />
          </div>
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold">
            Proven <span className={`bg-gradient-to-r ${gradient} bg-clip-text text-transparent`}>Results</span>
          </h2>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6 mb-16 md:mb-28">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div
                key={index}
                className="group relative overflow-hidden opacity-0 animate-fade-up"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="relative glass rounded-2xl p-4 sm:p-6 md:p-8 border border-white/10 hover:border-white/20 transition-all duration-500 hover:-translate-y-2 hover:shadow-xl h-full">
                  <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-0 group-hover:opacity-10 rounded-2xl transition-opacity duration-500`} />

                  <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center mb-3 sm:mb-4 group-hover:scale-110 transition-transform duration-500 shadow-lg`}>
                    <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                  </div>

                  <p className={`font-display text-3xl sm:text-4xl md:text-5xl font-bold bg-gradient-to-r ${stat.color} bg-clip-text text-transparent mb-1 sm:mb-2`}>
                    <AnimatedNumber value={stat.value} suffix={stat.suffix} delay={index * 100} />
                  </p>

                  <p className="text-xs sm:text-sm text-muted-foreground font-medium">{stat.label}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Client Endorsements — Editorial Stage + Interactive Ledger */}
        <div
          className="opacity-0 animate-fade-up"
          style={{ animationDelay: "350ms" }}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {/* Asymmetric Editorial Section Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10 pb-6 border-b border-white/[0.07]">
            <div>
              <div className="inline-flex items-center gap-3 mb-2.5">
                <span className={`w-2 h-2 rounded-full ${iconBg}`} />
                <span className="text-xs uppercase tracking-[0.22em] text-muted-foreground font-mono">
                  Verified Engagements
                </span>
              </div>
              <h3 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight">
                Client{" "}
                <span className={`bg-gradient-to-r ${gradient} bg-clip-text text-transparent`}>
                  Perspectives
                </span>
              </h3>
            </div>

            {/* Precision Counter & Step Controls */}
            <div className="flex items-center gap-3 self-start sm:self-auto">
              <span className="font-mono text-xs tracking-widest text-white/50 mr-1">
                <span className="text-white font-semibold">{activeReview.id}</span> / 0{CLIENT_REVIEWS.length}
              </span>
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous client perspective"
                className="w-9 h-9 rounded-full border border-white/[0.1] bg-white/[0.02] hover:bg-white/[0.08] hover:border-white/25 flex items-center justify-center text-white/70 hover:text-white transition-all duration-200"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next client perspective"
                className="w-9 h-9 rounded-full border border-white/[0.1] bg-white/[0.02] hover:bg-white/[0.08] hover:border-white/25 flex items-center justify-center text-white/70 hover:text-white transition-all duration-200"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 12-Column Precision-Dark Architectural Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
            {/* Left 7 Columns: Featured Editorial Spotlight Stage */}
            <div
              ref={stageRef}
              onPointerMove={handleStagePointerMove}
              style={{ "--mx": "50%", "--my": "25%" } as React.CSSProperties}
              className="lg:col-span-7 group relative rounded-2xl sm:rounded-3xl border border-white/[0.09] bg-[#08090c]/95 p-6 sm:p-8 md:p-10 flex flex-col justify-between overflow-hidden min-h-[300px] sm:min-h-[340px]"
            >
              {/* Subtle mouse spotlight glaze */}
              <div
                className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                style={{
                  background:
                    "radial-gradient(420px circle at var(--mx) var(--my), rgba(255,255,255,0.055), transparent 65%)",
                }}
              />

              {/* Subtle architectural corner gradient sheen */}
              <div
                className={`pointer-events-none absolute -top-28 -right-28 w-72 h-72 rounded-full bg-gradient-to-br ${gradient} opacity-[0.07] blur-3xl`}
              />

              {/* Top Stage Telemetry Bar */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 mb-8">
                <div className="flex items-center gap-2.5">
                  <span className="px-2.5 py-1 rounded-md bg-white/[0.04] border border-white/[0.08] font-mono text-[11px] tracking-wider text-white/70">
                    CASE // {activeReview.id}
                  </span>
                  <span className="text-xs text-white/45 font-medium">
                    {activeReview.discipline}
                  </span>
                </div>

                <div className="inline-flex items-center gap-1.5 text-xs text-white/60 font-mono">
                  <Globe className="w-3.5 h-3.5 text-white/40" />
                  <span>{activeReview.location}</span>
                </div>
              </div>

              {/* Main Pull-Quote Canvas */}
              <div className="relative z-10 flex-grow flex items-center my-2">
                <AnimatePresence mode="wait">
                  <motion.blockquote
                    key={activeReview.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="relative"
                  >
                    <span
                      aria-hidden="true"
                      className={`block font-display text-4xl sm:text-5xl leading-none bg-gradient-to-r ${gradient} bg-clip-text text-transparent opacity-65 select-none mb-2`}
                    >
                      &ldquo;
                    </span>
                    <p className="font-display text-xl sm:text-2xl md:text-[1.65rem] leading-[1.45] font-medium tracking-[-0.015em] text-white/95">
                      {activeReview.quote}
                    </p>
                  </motion.blockquote>
                </AnimatePresence>
              </div>

              {/* Bottom Attribution & Auto-Cycle Progress Hairline */}
              <div className="relative z-10 mt-8 pt-6 border-t border-white/[0.08]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeReview.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-display font-semibold text-sm sm:text-base text-white">
                        {activeReview.project}
                      </p>
                      <p className="text-xs sm:text-sm text-white/50 mt-0.5">
                        {activeReview.client}
                      </p>
                    </div>

                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.03] border border-white/[0.08]">
                      <span className={`w-1.5 h-1.5 rounded-full ${iconBg}`} />
                      <span className="text-[11px] font-mono uppercase tracking-wider text-white/75">
                        {activeReview.outcome}
                      </span>
                    </div>
                  </motion.div>
                </AnimatePresence>

                {/* Auto-advance progress line */}
                <div className="mt-5 h-[2px] w-full rounded-full bg-white/[0.06] overflow-hidden">
                  {!isPaused ? (
                    <motion.div
                      key={`progress-${activeReview.id}`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: ROTATION_INTERVAL_MS / 1000, ease: "linear" }}
                      className={`h-full w-full origin-left bg-gradient-to-r ${gradient} opacity-80`}
                    />
                  ) : (
                    <div className={`h-full w-1/3 bg-gradient-to-r ${gradient} opacity-40`} />
                  )}
                </div>
              </div>
            </div>

            {/* Right 5 Columns: Interactive Client Cue Ledger */}
            <div className="lg:col-span-5 flex flex-col gap-3">
              {CLIENT_REVIEWS.map((review, index) => {
                const isActive = index === activeIndex;
                return (
                  <button
                    key={review.id}
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    onMouseEnter={() => setActiveIndex(index)}
                    className={`group relative w-full text-left rounded-2xl p-5 sm:p-6 border transition-all duration-300 flex-1 flex flex-col justify-between overflow-hidden ${
                      isActive
                        ? "bg-white/[0.05] border-white/25 opacity-100 shadow-[0_12px_40px_-15px_rgba(0,0,0,0.8)]"
                        : "bg-[#090a0e]/70 border-white/[0.06] opacity-55 hover:opacity-85 hover:border-white/15"
                    }`}
                  >
                    {/* Active vertical accent rail */}
                    <span
                      className={`absolute left-0 top-4 bottom-4 w-[3px] rounded-r-full transition-all duration-300 bg-gradient-to-b ${gradient} ${
                        isActive ? "opacity-100 scale-y-100" : "opacity-0 scale-y-50"
                      }`}
                    />

                    <div className="flex items-start justify-between gap-3 mb-3 pl-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`font-mono text-xs px-2 py-0.5 rounded border transition-colors ${
                            isActive
                              ? "border-white/25 text-white bg-white/[0.07]"
                              : "border-white/[0.07] text-white/45 bg-transparent"
                          }`}
                        >
                          {review.id}
                        </span>
                        <span className="font-display font-semibold text-sm sm:text-base text-white">
                          {review.project}
                        </span>
                      </div>

                      <span className="text-[11px] font-mono text-white/45 shrink-0">
                        {review.location}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-white/65 line-clamp-2 leading-relaxed pl-2 mb-3">
                      &ldquo;{review.quote}&rdquo;
                    </p>

                    <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-white/45 pl-2">
                      <span>{review.client}</span>
                      <span className={isActive ? "text-white/80" : "text-white/35"}>
                        {isActive ? "Reading" : "Select →"}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CreativeShowcase;
