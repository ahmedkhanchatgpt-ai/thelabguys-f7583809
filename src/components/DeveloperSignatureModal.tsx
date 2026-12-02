/**
 * Developer Signature Curtain Reveal ("miles" Easter Egg)
 *
 * Where it runs: Mounted globally in `src/App.tsx`; opens when a visitor types
 * `miles` anywhere outside text inputs.
 *
 * How it works:
 *  1. Renders an obsidian cinema title-sequence curtain (`<AnimatePresence>`)
 *     featuring optical corner calibration crosshairs, animated `1px` letterbox rules,
 *     and a soft horizontal anamorphic lens flare sweep.
 *  2. Plays a masked typographic reveal (`Site Developed by` -> `M.Ahmed`) paired
 *     with an SVG vector stroke-draw flourish (`pathLength: 0 -> 1`).
 *  3. Tracks pointer parallax at 60fps via `requestAnimationFrame` mutating CSS vars
 *     (`--px`, `--py`) without React re-renders; pauses the bottom horizon timer on hover.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

interface DeveloperSignatureModalProps {
  open: boolean;
  onClose: () => void;
}

const SEQUENCE_CHARS = ["M", "I", "L", "E", "S"] as const;
const AUTO_CLOSE_MS = 9500;

export function DeveloperSignatureModal({ open, onClose }: DeveloperSignatureModalProps) {
  const stageRef = useRef<HTMLDivElement>(null);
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

  // Auto-dismiss after AUTO_CLOSE_MS unless hovering to inspect
  useEffect(() => {
    if (!open || hovered) return;
    const timer = window.setTimeout(onClose, AUTO_CLOSE_MS);
    return () => window.clearTimeout(timer);
  }, [open, hovered, onClose]);

  // 60fps pointer parallax via CSS vars (no React state churn)
  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (!el || e.pointerType !== "mouse") return;
    const clientX = e.clientX;
    const clientY = e.clientY;

    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      const rect = el.getBoundingClientRect();
      const nx = (clientX - rect.left) / rect.width - 0.5;
      const ny = (clientY - rect.top) / rect.height - 0.5;
      el.style.setProperty("--px", `${(nx * 24).toFixed(1)}px`);
      el.style.setProperty("--py", `${(ny * 16).toFixed(1)}px`);
    });
  }, []);

  const handlePointerLeave = useCallback(() => {
    setHovered(false);
    const el = stageRef.current;
    if (!el) return;
    el.style.setProperty("--px", "0px");
    el.style.setProperty("--py", "0px");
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
          ref={stageRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          style={{ "--px": "0px", "--py": "0px" } as React.CSSProperties}
          className="fixed inset-0 z-[100] flex items-center justify-center p-5 sm:p-10 overflow-hidden"
        >
          {/* Obsidian Studio Curtain Backdrop */}
          <div
            onClick={onClose}
            className="absolute inset-0 bg-[#050507]/92 backdrop-blur-2xl cursor-pointer"
          />

          {/* Subtle Optical Vignette */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 65% 55% at 50% 50%, rgba(255,255,255,0.035) 0%, transparent 70%)",
            }}
          />

          {/* Anamorphic Horizontal Lens Flare Sweep (GPU transform only) */}
          <motion.div
            initial={{ x: "-65%", opacity: 0 }}
            animate={{ x: ["-45%", "45%", "-45%"], opacity: [0.15, 0.55, 0.15] }}
            transition={{ duration: 8.5, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute top-1/2 left-1/2 -translate-y-1/2 -translate-x-1/2 w-[90vw] max-w-[960px] h-[2px] bg-gradient-to-r from-transparent via-white/45 to-transparent blur-[1px]"
          />
          <motion.div
            initial={{ scaleX: 0.4, opacity: 0 }}
            animate={{ scaleX: [0.85, 1.1, 0.85], opacity: [0.08, 0.22, 0.08] }}
            transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute top-1/2 left-1/2 -translate-y-1/2 -translate-x-1/2 w-[70vw] max-w-[780px] h-28 bg-gradient-to-r from-transparent via-purple-400/20 to-transparent blur-3xl"
          />

          {/* Cinema Letterbox Registration Frame */}
          <div
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            className="relative z-10 w-full max-w-3xl py-10 sm:py-14 px-4 sm:px-8"
          >
            {/* Corner Viewfinder Calibration Ticks */}
            <motion.span
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 0.55 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="pointer-events-none absolute top-0 left-0 w-4 h-4 border-t border-l border-white/40"
            />
            <motion.span
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 0.55 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="pointer-events-none absolute top-0 right-0 w-4 h-4 border-t border-r border-white/40"
            />
            <motion.span
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 0.55 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="pointer-events-none absolute bottom-0 left-0 w-4 h-4 border-b border-l border-white/40"
            />
            <motion.span
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 0.55 }}
              transition={{ duration: 0.5, delay: 0.25 }}
              className="pointer-events-none absolute bottom-0 right-0 w-4 h-4 border-b border-r border-white/40"
            />

            {/* Top Optical Bar: Sequence Echo + Close */}
            <div className="flex items-center justify-between gap-4 pb-6 mb-10 sm:mb-14 border-b border-white/[0.08]">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-6 bg-white/35" />
                <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.3em] text-white/55">
                  {SEQUENCE_CHARS.map((ch, idx) => (
                    <motion.span
                      key={ch}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.12 + idx * 0.06, duration: 0.35 }}
                    >
                      {ch}
                    </motion.span>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close developer credit"
                className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.22em] text-white/45 hover:text-white transition-colors"
              >
                <span className="hidden sm:inline">ESC</span>
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Parallax Centerpiece Title Sequence */}
            <div
              style={{
                transform: "translate3d(var(--px), var(--py), 0)",
                transition: "transform 260ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
              className="text-center py-4 sm:py-6"
            >
              {/* Masked Label Line */}
              <div className="overflow-hidden mb-3 sm:mb-4">
                <motion.p
                  initial={{ y: "100%", letterSpacing: "0.45em", opacity: 0 }}
                  animate={{ y: "0%", letterSpacing: "0.28em", opacity: 1 }}
                  transition={{ duration: 0.75, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  className="text-[11px] sm:text-xs uppercase text-white/50 font-medium"
                >
                  Site Developed by
                </motion.p>
              </div>

              {/* Masked Hero Wordmark + Specular Light Sweep */}
              <div className="overflow-hidden relative inline-block px-2">
                <motion.h2
                  id="dev-signature-title"
                  initial={{ y: "105%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{ duration: 0.8, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className="relative font-display text-5xl sm:text-7xl md:text-8xl font-bold tracking-[-0.03em] leading-[1.05] text-white"
                >
                  <span className="bg-gradient-to-b from-white via-white to-white/60 bg-clip-text text-transparent">
                    M.Ahmed
                  </span>

                  {/* Realistic metallic specular glint pass */}
                  <motion.span
                    aria-hidden="true"
                    initial={{ x: "-130%" }}
                    animate={{ x: "160%" }}
                    transition={{ duration: 1.8, delay: 0.8, ease: [0.22, 1, 0.36, 1], repeat: Infinity, repeatDelay: 4 }}
                    className="pointer-events-none absolute inset-y-0 w-24 bg-gradient-to-r from-transparent via-white/30 to-transparent -skew-x-12 blur-md"
                  />
                </motion.h2>
              </div>

              {/* Kinetic Vector Autograph / Architectural Horizon Flourish */}
              <div className="mt-5 sm:mt-6 flex justify-center">
                <svg
                  viewBox="0 0 280 20"
                  className="w-48 sm:w-64 h-5 overflow-visible"
                  fill="none"
                >
                  <defs>
                    <linearGradient id="devStrokeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="rgba(255,255,255,0)" />
                      <stop offset="35%" stopColor="rgba(216,180,254,0.85)" />
                      <stop offset="65%" stopColor="rgba(244,114,182,0.85)" />
                      <stop offset="100%" stopColor="rgba(255,255,255,0)" />
                    </linearGradient>
                  </defs>
                  <motion.path
                    d="M 10 10 Q 95 2, 140 10 T 270 10"
                    stroke="url(#devStrokeGrad)"
                    strokeWidth="1.25"
                    strokeLinecap="round"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 1.05, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  />
                </svg>
              </div>

              {/* Sub-caption */}
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.72, duration: 0.55 }}
                className="mt-4 text-xs sm:text-sm text-white/45 tracking-wide font-light"
              >
                Architecture, Interactive Motion &amp; Craft — The Lab Guys
              </motion.p>
            </div>

            {/* Bottom Optical Rule & Horizon Countdown */}
            <div className="mt-10 sm:mt-14 pt-5 border-t border-white/[0.08] flex flex-col gap-4">
              <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.2em] text-white/35">
                <span>Colophon</span>
                <button
                  type="button"
                  onClick={onClose}
                  className="hover:text-white/80 transition-colors"
                >
                  Click anywhere to return
                </button>
              </div>

              <div className="h-[1px] w-full bg-white/[0.06] overflow-hidden">
                {!hovered ? (
                  <motion.div
                    key="curtain-timer"
                    initial={{ scaleX: 1 }}
                    animate={{ scaleX: 0 }}
                    transition={{ duration: AUTO_CLOSE_MS / 1000, ease: "linear" }}
                    className="h-full w-full origin-left bg-white/50"
                  />
                ) : (
                  <div className="h-full w-full bg-white/30" />
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
