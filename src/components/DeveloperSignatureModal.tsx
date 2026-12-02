/**
 * Developer Signature Reveal Modal ("miles" Easter Egg)
 *
 * Where it runs: Mounted globally in `src/App.tsx`, triggered when a visitor types
 * `miles` on any non-input element anywhere on the site.
 *
 * How it works:
 *  1. Opens with an obsidian frosted-glass studio placard inside `<AnimatePresence>`,
 *     complete with an expanding radial light pulse and deterministic floating motes.
 *  2. Uses GPU-only CSS/Framer transforms (`transform`, `opacity`, `scale`) and a
 *     `requestAnimationFrame`-throttled pointer tracker updating CSS variables (`--gx`,
 *     `--gy`, `--rx`, `--ry`) directly on the DOM node so mouse tilt/specular sheen
 *     stays 60fps with zero React re-renders.
 *  3. Displays animated keycap feedback (`M I L E S`), an SVG architectural seal with
 *     stroke-draw + counter-rotating rings, and an auto-dismiss progress hairline that
 *     pauses while hovered.
 */
import { useEffect, useRef, useState, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, Sparkles, Terminal } from "lucide-react";

interface DeveloperSignatureModalProps {
  open: boolean;
  onClose: () => void;
}

// Deterministic ambient motes (no Math.random during render)
const AMBIENT_MOTES = [
  { id: 0, left: "14%", top: "24%", delay: 0.1, duration: 3.6, size: 3 },
  { id: 1, left: "82%", top: "18%", delay: 0.5, duration: 4.1, size: 4 },
  { id: 2, left: "26%", top: "76%", delay: 0.9, duration: 3.8, size: 3 },
  { id: 3, left: "74%", top: "72%", delay: 0.3, duration: 4.4, size: 4 },
  { id: 4, left: "50%", top: "12%", delay: 0.7, duration: 3.9, size: 3 },
  { id: 5, left: "88%", top: "48%", delay: 1.1, duration: 4.2, size: 3 },
  { id: 6, left: "10%", top: "54%", delay: 0.4, duration: 3.5, size: 4 },
  { id: 7, left: "62%", top: "85%", delay: 0.8, duration: 4.0, size: 3 },
] as const;

const TRIGGER_KEYS = ["M", "I", "L", "E", "S"] as const;
const AUTO_CLOSE_MS = 9000;

export function DeveloperSignatureModal({ open, onClose }: DeveloperSignatureModalProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const [hovered, setHovered] = useState(false);

  // Close cleanly on Escape key
  useEffect(() => {
    if (!open) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  // Auto-dismiss after AUTO_CLOSE_MS unless the user is hovering to inspect
  useEffect(() => {
    if (!open || hovered) return;
    const timer = window.setTimeout(onClose, AUTO_CLOSE_MS);
    return () => window.clearTimeout(timer);
  }, [open, hovered, onClose]);

  // Subtle GPU-composited 3D perspective & specular spotlight via CSS vars (no React state churn)
  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el || e.pointerType !== "mouse") return;

    const clientX = e.clientX;
    const clientY = e.clientY;

    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      const rect = el.getBoundingClientRect();
      const x = (clientX - rect.left) / rect.width;
      const y = (clientY - rect.top) / rect.height;

      const rotateY = (x - 0.5) * 10; // deg
      const rotateX = (0.5 - y) * 10; // deg

      el.style.setProperty("--gx", `${(x * 100).toFixed(1)}%`);
      el.style.setProperty("--gy", `${(y * 100).toFixed(1)}%`);
      el.style.setProperty("--rx", `${rotateX.toFixed(2)}deg`);
      el.style.setProperty("--ry", `${rotateY.toFixed(2)}deg`);
    });
  }, []);

  const handlePointerLeave = useCallback(() => {
    setHovered(false);
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty("--gx", "50%");
    el.style.setProperty("--gy", "30%");
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="dev-signature-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
          style={{ perspective: 1200 }}
        >
          {/* Obsidian studio backdrop with radial blur */}
          <motion.div
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-[#050508]/80 backdrop-blur-xl cursor-pointer"
          />

          {/* Expanding shockwave pulse behind card */}
          <motion.div
            initial={{ scale: 0.3, opacity: 0.7 }}
            animate={{ scale: 2.2, opacity: 0 }}
            transition={{ duration: 1.3, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute w-72 h-72 rounded-full border border-purple-400/50"
          />
          <motion.div
            initial={{ scale: 0.2, opacity: 0.5 }}
            animate={{ scale: 1.8, opacity: 0 }}
            transition={{ duration: 1.0, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute w-72 h-72 rounded-full border border-cyan-400/40"
          />

          {/* 3D Tilt Wrapper */}
          <motion.div
            ref={cardRef}
            onPointerMove={handlePointerMove}
            onPointerEnter={() => setHovered(true)}
            onPointerLeave={handlePointerLeave}
            initial={{ opacity: 0, scale: 0.84, y: 28, rotateX: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: -16, rotateX: -8 }}
            transition={{ type: "spring", stiffness: 260, damping: 24, mass: 0.9 }}
            style={
              {
                "--gx": "50%",
                "--gy": "25%",
                "--rx": "0deg",
                "--ry": "0deg",
                transform: "rotateX(var(--rx)) rotateY(var(--ry))",
                transition: "transform 180ms cubic-bezier(0.22, 1, 0.36, 1)",
              } as React.CSSProperties
            }
            className="relative w-full max-w-[460px] rounded-[28px] p-[1px] overflow-hidden shadow-[0_32px_90px_-20px_rgba(147,51,234,0.5)]"
          >
            {/* Rotating prismatic conic border beam */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 7, repeat: Infinity, ease: "linear" }}
              className="pointer-events-none absolute -inset-[80%] opacity-90"
              style={{
                background:
                  "conic-gradient(from 0deg, transparent 0deg, rgba(168,85,247,0.9) 55deg, rgba(236,72,153,0.95) 115deg, rgba(34,211,238,0.85) 175deg, transparent 240deg, transparent 360deg)",
              }}
            />

            {/* Obsidian Collector Surface */}
            <div className="relative rounded-[27px] bg-[#09090e]/95 px-6 pt-7 pb-6 sm:px-8 sm:pt-8 sm:pb-7 overflow-hidden">
              {/* Pointer-tracked specular glass reflection */}
              <div
                className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                style={{
                  background:
                    "radial-gradient(360px circle at var(--gx) var(--gy), rgba(255,255,255,0.09), rgba(168,85,247,0.06) 35%, transparent 70%)",
                }}
              />

              {/* Subtle precision architectural lattice */}
              <div
                className="pointer-events-none absolute inset-0 opacity-[0.04]"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.6) 1px, transparent 1px)",
                  backgroundSize: "28px 28px",
                }}
              />

              {/* Floating light motes */}
              {AMBIENT_MOTES.map((mote) => (
                <motion.span
                  key={mote.id}
                  initial={{ opacity: 0, y: 12, scale: 0.6 }}
                  animate={{
                    opacity: [0, 0.85, 0],
                    y: [8, -18, -32],
                    scale: [0.6, 1.15, 0.5],
                  }}
                  transition={{
                    duration: mote.duration,
                    delay: mote.delay,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  style={{
                    left: mote.left,
                    top: mote.top,
                    width: mote.size,
                    height: mote.size,
                  }}
                  className="pointer-events-none absolute rounded-full bg-gradient-to-tr from-purple-300 via-pink-300 to-cyan-200 blur-[0.5px]"
                />
              ))}

              {/* Close button */}
              <motion.button
                type="button"
                onClick={onClose}
                whileHover={{ scale: 1.08, rotate: 90 }}
                whileTap={{ scale: 0.92 }}
                aria-label="Close developer credit"
                className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-white/[0.05] hover:bg-white/[0.12] border border-white/[0.1] flex items-center justify-center text-white/60 hover:text-white transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </motion.button>

              {/* Top Sequence Tag + Keycaps */}
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.12, duration: 0.4 }}
                className="relative z-10 flex items-center justify-between gap-2 mb-6 pr-8"
              >
                <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/[0.08]">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                  </span>
                  <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-white/70">
                    Signature Unlocked
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  {TRIGGER_KEYS.map((letter, idx) => (
                    <motion.span
                      key={letter}
                      initial={{ opacity: 0, y: -6, scale: 0.7 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{
                        delay: 0.18 + idx * 0.055,
                        type: "spring",
                        stiffness: 380,
                        damping: 20,
                      }}
                      className="w-5 h-5 rounded-[5px] bg-white/[0.06] border border-white/[0.14] shadow-[inset_0_-1px_0_rgba(255,255,255,0.12)] flex items-center justify-center text-[10px] font-mono font-semibold text-purple-200"
                    >
                      {letter}
                    </motion.span>
                  ))}
                </div>
              </motion.div>

              {/* Kinetic Orbital Seal & Monogram */}
              <div className="relative z-10 flex justify-center my-4">
                <div className="relative w-28 h-28 flex items-center justify-center">
                  {/* Ambient bloom */}
                  <motion.div
                    animate={{ scale: [1, 1.15, 1], opacity: [0.35, 0.6, 0.35] }}
                    transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute inset-2 rounded-full bg-gradient-to-tr from-purple-600/40 via-pink-500/35 to-cyan-400/35 blur-xl"
                  />

                  {/* Outer SVG orbital rings with draw-in animation */}
                  <motion.svg
                    viewBox="0 0 120 120"
                    className="absolute inset-0 w-full h-full"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
                  >
                    <defs>
                      <linearGradient id="sigRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#c084fc" />
                        <stop offset="50%" stopColor="#f472b6" />
                        <stop offset="100%" stopColor="#22d3ee" />
                      </linearGradient>
                    </defs>
                    <motion.circle
                      cx="60"
                      cy="60"
                      r="55"
                      fill="none"
                      stroke="url(#sigRingGrad)"
                      strokeWidth="1"
                      strokeDasharray="6 6"
                      initial={{ pathLength: 0, opacity: 0 }}
                      animate={{ pathLength: 1, opacity: 0.7 }}
                      transition={{ duration: 1.1, ease: "easeOut" }}
                    />
                  </motion.svg>

                  <motion.svg
                    viewBox="0 0 120 120"
                    className="absolute inset-0 w-full h-full"
                    animate={{ rotate: -360 }}
                    transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
                  >
                    <motion.circle
                      cx="60"
                      cy="60"
                      r="44"
                      fill="none"
                      stroke="rgba(255,255,255,0.22)"
                      strokeWidth="1"
                      strokeDasharray="48 24 12 24"
                      initial={{ pathLength: 0, opacity: 0 }}
                      animate={{ pathLength: 1, opacity: 0.9 }}
                      transition={{ duration: 0.9, delay: 0.15, ease: "easeOut" }}
                    />
                  </motion.svg>

                  {/* Center glass medallion */}
                  <motion.div
                    initial={{ scale: 0, rotate: -35 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 280, damping: 18, delay: 0.18 }}
                    className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-white/[0.12] to-white/[0.02] border border-white/20 backdrop-blur-md flex items-center justify-center shadow-[0_10px_30px_rgba(168,85,247,0.35)]"
                  >
                    <span className="font-display font-bold text-xl tracking-tight bg-gradient-to-br from-white via-purple-200 to-pink-300 bg-clip-text text-transparent">
                      MA
                    </span>
                    <motion.span
                      animate={{ rotate: [0, 15, -15, 0], scale: [1, 1.2, 1] }}
                      transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                      className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#09090e] border border-purple-400/50 flex items-center justify-center"
                    >
                      <Sparkles className="w-2.5 h-2.5 text-purple-300" />
                    </motion.span>
                  </motion.div>
                </div>
              </div>

              {/* Main Staggered Credit Typography */}
              <div className="relative z-10 text-center mt-2 mb-6">
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.28, duration: 0.45 }}
                  className="text-xs uppercase tracking-[0.26em] text-white/55 font-medium mb-2"
                >
                  Site Developed by
                </motion.p>

                <motion.h2
                  id="dev-signature-title"
                  initial={{ opacity: 0, y: 14, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: 0.36, type: "spring", stiffness: 240, damping: 20 }}
                  className="relative inline-block font-display text-3xl sm:text-4xl font-extrabold tracking-tight"
                >
                  <span className="bg-gradient-to-r from-white via-purple-200 via-50% to-cyan-200 bg-clip-text text-transparent">
                    M.Ahmed
                  </span>
                  {/* Kinetic underline sweep */}
                  <motion.span
                    initial={{ scaleX: 0, opacity: 0 }}
                    animate={{ scaleX: 1, opacity: 1 }}
                    transition={{ delay: 0.55, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    className="block h-[2px] w-full mt-1.5 origin-left rounded-full bg-gradient-to-r from-purple-500 via-pink-500 to-cyan-400"
                  />
                </motion.h2>

                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.48, duration: 0.5 }}
                  className="mt-3 text-xs sm:text-sm text-white/60 max-w-[32ch] mx-auto leading-relaxed"
                >
                  Hand-crafted motion engineering, bespoke dark architecture & interactive web polish.
                </motion.p>
              </div>

              {/* Studio Build Plate Metadata */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.54, duration: 0.45 }}
                className="relative z-10 grid grid-cols-2 gap-2.5 pt-4 border-t border-white/[0.08]"
              >
                <div className="rounded-xl bg-white/[0.03] border border-white/[0.07] px-3 py-2.5 flex items-center gap-2.5">
                  <Terminal className="w-3.5 h-3.5 text-purple-300 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-wider text-white/40">Craft</p>
                    <p className="text-xs font-medium text-white/85 truncate">Full-Stack & Motion</p>
                  </div>
                </div>
                <div className="rounded-xl bg-white/[0.03] border border-white/[0.07] px-3 py-2.5 flex items-center justify-between">
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-wider text-white/40">Studio</p>
                    <p className="text-xs font-medium text-white/85 truncate">The Lab Guys</p>
                  </div>
                  <span className="text-[10px] font-mono text-white/35">ESC</span>
                </div>
              </motion.div>

              {/* Hairline progress timer (pauses smoothly while hovered) */}
              <div className="relative z-10 mt-5 h-[2px] w-full rounded-full bg-white/[0.07] overflow-hidden">
                {!hovered ? (
                  <motion.div
                    key="timer-running"
                    initial={{ scaleX: 1 }}
                    animate={{ scaleX: 0 }}
                    transition={{ duration: AUTO_CLOSE_MS / 1000, ease: "linear" }}
                    className="h-full w-full origin-left bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400"
                  />
                ) : (
                  <div className="h-full w-full bg-gradient-to-r from-purple-400/50 via-pink-400/50 to-cyan-400/50" />
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
