/**
 * Creative Showcase — Proven Metrics & Editorial Client Perspectives
 *
 * Where it runs: Rendered inside `TeamMemberProfile.tsx` for studio creatives.
 * How it works:
 *  1. Displays the 4 core delivery metrics with IntersectionObserver-triggered `AnimatedNumber`.
 *  2. Renders client feedback as an open, frameless Awwwards-style editorial spread:
 *     - Zero bordered quote boxes, star rows, emoji pins, or duplicated preview quotes.
 *     - Oversized kinetic pull-quote on the left paired with an architectural vertical
 *       hairline attribution & chapter selector rail on the right.
 *     - Ultra-thin `1px` cinema timeline progress line at the base (pauses on hover).
 */
import { TrendingUp, Award, Clock, Users, ArrowLeft, ArrowRight } from "lucide-react";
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
    location: "London, UK",
    client: "Social Media Agency",
  },
  {
    id: "02",
    quote:
      "Outstanding work! The motion graphics exceeded our expectations. Very responsive, patient, and delivered ahead of schedule. Already booked for our next campaign.",
    project: "Brand Commercial",
    discipline: "Motion & Visual Identity",
    location: "Singapore",
    client: "Marketing Director",
  },
  {
    id: "03",
    quote:
      "Exceptional quality and professionalism. The cinematic editing transformed our raw footage into something truly remarkable. A true creative partner.",
    project: "Documentary Series",
    discipline: "Long-Form Narrative",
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

  const stats = [
    { value: 500, suffix: "+", label: "Videos Delivered", icon: TrendingUp, color: "from-purple-500 to-pink-500" },
    { value: 100, suffix: "+", label: "Global Clients", icon: Users, color: "from-cyan-500 to-blue-500" },
    { value: 5, suffix: "+", label: "Years Experience", icon: Award, color: "from-amber-500 to-orange-500" },
    { value: 48, suffix: "h", label: "Fast Turnaround", icon: Clock, color: "from-emerald-500 to-teal-500" },
  ];

  // Auto-cycle endorsements gently when not hovered or interacted with
  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % CLIENT_REVIEWS.length);
    }, ROTATION_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  const handlePrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + CLIENT_REVIEWS.length) % CLIENT_REVIEWS.length);
  }, []);

  const handleNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % CLIENT_REVIEWS.length);
  }, []);

  const activeReview = CLIENT_REVIEWS[activeIndex];

  return (
    <section className="py-14 md:py-28 relative overflow-hidden">
      {/* Ambient studio wash */}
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
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6 mb-20 md:mb-32">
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

        {/* Frameless Editorial Client Endorsements */}
        <div
          className="relative opacity-0 animate-fade-up"
          style={{ animationDelay: "350ms" }}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {/* Minimal Typographic Top Rule */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-10 md:mb-14 border-b border-white/[0.08]">
            <div className="flex items-center gap-3">
              <span className={`w-2 h-2 rounded-full ${iconBg}`} />
              <span className="text-xs uppercase tracking-[0.26em] text-white/55 font-medium">
                Client Endorsements
              </span>
            </div>

            {/* Minimal Chapter Numerals & Arrow Controls */}
            <div className="flex items-center gap-5">
              <div className="flex items-center gap-4">
                {CLIENT_REVIEWS.map((item, idx) => {
                  const active = idx === activeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`View review ${item.id}: ${item.project}`}
                      className={`relative pb-1.5 text-xs font-mono tracking-widest transition-colors duration-300 ${
                        active ? "text-white" : "text-white/35 hover:text-white/70"
                      }`}
                    >
                      {item.id}
                      {active && (
                        <motion.span
                          layoutId="endorsement-num-underline"
                          transition={{ type: "spring", stiffness: 360, damping: 30 }}
                          className={`absolute left-0 right-0 bottom-0 h-[1.5px] bg-gradient-to-r ${gradient}`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="h-4 w-px bg-white/10" />

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous endorsement"
                  className="p-1.5 text-white/50 hover:text-white transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next endorsement"
                  className="p-1.5 text-white/50 hover:text-white transition-colors"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Open-Canvas 12-Column Editorial Spread (Zero Containers / Zero Borders around quote) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left 8 Columns: Oversized Breathing Pull-Quote */}
            <div className="lg:col-span-8 relative min-h-[190px] sm:min-h-[220px] flex items-center">
              {/* Subtle architectural numeral watermark behind quote */}
              <AnimatePresence mode="wait">
                <motion.span
                  key={`watermark-${activeReview.id}`}
                  aria-hidden="true"
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 0.045, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.04 }}
                  transition={{ duration: 0.5 }}
                  className={`pointer-events-none select-none absolute -top-8 -left-2 sm:-left-4 font-display font-bold text-[7.5rem] sm:text-[10rem] leading-none bg-gradient-to-b ${gradient} bg-clip-text text-transparent`}
                >
                  {activeReview.id}
                </motion.span>
              </AnimatePresence>

              <AnimatePresence mode="wait">
                <motion.blockquote
                  key={activeReview.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                  className="relative z-10 max-w-[34ch]"
                >
                  <p className="font-display text-2xl sm:text-3xl md:text-[2.15rem] lg:text-[2.35rem] leading-[1.32] font-light tracking-[-0.02em] text-white/95">
                    &ldquo;{activeReview.quote}&rdquo;
                  </p>
                </motion.blockquote>
              </AnimatePresence>
            </div>

            {/* Right 4 Columns: Frameless Attribution & Project Index Credits */}
            <div className="lg:col-span-4 lg:border-l lg:border-white/[0.08] lg:pl-10 flex flex-col justify-between space-y-10">
              {/* Active Attribution Block */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={`meta-${activeReview.id}`}
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -6 }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-2"
                >
                  <p className="text-xs uppercase tracking-[0.2em] text-white/45">
                    {activeReview.discipline}
                  </p>
                  <p className="font-display text-xl sm:text-2xl font-semibold text-white tracking-tight">
                    {activeReview.client}
                  </p>
                  <p className="text-sm text-white/55">
                    {activeReview.project} — {activeReview.location}
                  </p>
                </motion.div>
              </AnimatePresence>

              {/* Borderless Chapter Titles (Zero duplicate quotes) */}
              <div className="space-y-1 pt-2">
                {CLIENT_REVIEWS.map((review, index) => {
                  const isActive = index === activeIndex;
                  return (
                    <button
                      key={review.id}
                      type="button"
                      onClick={() => setActiveIndex(index)}
                      className={`group w-full py-2.5 flex items-center justify-between text-left border-b border-white/[0.06] transition-opacity duration-300 ${
                        isActive ? "opacity-100" : "opacity-40 hover:opacity-75"
                      }`}
                    >
                      <span className="flex items-center gap-3 text-sm font-medium text-white">
                        <span className="font-mono text-[11px] text-white/45">{review.id}</span>
                        <span>{review.project}</span>
                      </span>
                      <span
                        className={`h-px transition-all duration-300 bg-gradient-to-r ${gradient} ${
                          isActive ? "w-6 opacity-100" : "w-0 opacity-0 group-hover:w-4 group-hover:opacity-60"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Subtle Cinema Timeline Progress Hairline */}
          <div className="mt-12 md:mt-16 h-px w-full bg-white/[0.06] overflow-hidden">
            {!isPaused ? (
              <motion.div
                key={`timeline-${activeReview.id}`}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: ROTATION_INTERVAL_MS / 1000, ease: "linear" }}
                className={`h-full w-full origin-left bg-gradient-to-r ${gradient} opacity-70`}
              />
            ) : (
              <div className={`h-full w-1/3 bg-gradient-to-r ${gradient} opacity-35`} />
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default CreativeShowcase;
