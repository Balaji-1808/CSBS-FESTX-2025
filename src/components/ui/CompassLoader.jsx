import React, { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

const CompassLoader = ({ duration = 4000 }) => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timeoutId = setTimeout(() => setVisible(false), clamp(duration, 800, 20000));
    return () => clearTimeout(timeoutId);
  }, [duration]);

  // Precompute tick indices once for performance
  const tickIndices = useMemo(() => Array.from({ length: 60 }, (_, i) => i), []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="compass-loader"
          className="fixed inset-0 z-[2000] flex flex-col items-center justify-center bg-gradient-to-b from-[rgba(0,0,0,0.92)] to-[rgba(15,15,20,0.96)] text-white"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          aria-live="polite"
        >
          {/* Ambient glow */}
          <motion.div
            className="absolute w-[22rem] h-[22rem] rounded-full bg-yellow-400/10 blur-3xl"
            animate={{ scale: [1, 1.25, 1], opacity: [0.15, 0.5, 0.15] }}
            transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}
            aria-hidden
          />

          {/* Compass wrapper (non-rotating) */}
          <div className="relative w-56 h-56 select-none">
            {/* Drop shadow base */}
            <div className="absolute inset-2 rounded-full shadow-[0_0_60px_rgba(255,210,80,0.18),0_20px_60px_rgba(0,0,0,0.65)]" aria-hidden />

            {/* Rotating dial/card only */}
            <motion.div
              className="absolute inset-0 rounded-full overflow-hidden"
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 12, ease: "linear" }}
              aria-hidden
            >
              {/* Outer bezel with metallic look */}
              <div className="absolute inset-0 rounded-full p-[6px] bg-[conic-gradient(from_180deg,#5b4315,#f4d27a_30%,#5b4315_60%,#e2bb5c_85%,#5b4315)]" />

              {/* Inner ring & face */}
              <div className="absolute inset-[10px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,249,230,0.08),rgba(20,14,6,0.9))] ring-2 ring-yellow-500/50" />
              <div className="absolute inset-[18px] rounded-full bg-[conic-gradient(from_90deg,rgba(255,222,89,0.08),rgba(0,0,0,0)_25%,rgba(255,222,89,0.08)_50%,rgba(0,0,0,0)_75%,rgba(255,222,89,0.08)_100%)] opacity-30" />

              {/* Major and minor ticks */}
              {tickIndices.map((i) => {
                const isMajor = i % 5 === 0; // 60 ticks -> every 5th is 30° major tick
                const angle = i * 6; // 360/60
                return (
                  <div
                    key={i}
                    className={`absolute left-1/2 top-1/2 origin-center ${
                      isMajor ? "w-[3px] h-6 bg-yellow-300/90" : "w-[2px] h-3 bg-yellow-300/60"
                    }`}
                    style={{ transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(-98px)` }}
                    aria-hidden
                  />
                );
              })}

              {/* Cardinal letters (rotate with dial for classic card) */}
              <div className="absolute inset-0">
                <div className="absolute left-1/2 -translate-x-1/2 -top-3 text-yellow-300 font-bold tracking-widest">N</div>
                <div className="absolute left-1/2 -translate-x-1/2 -bottom-3 text-yellow-300 font-bold tracking-widest">S</div>
                <div className="absolute top-1/2 -translate-y-1/2 -left-3 text-yellow-300 font-bold tracking-widest">W</div>
                <div className="absolute top-1/2 -translate-y-1/2 -right-3 text-yellow-300 font-bold tracking-widest">E</div>
              </div>

              {/* Screws around bezel */}
              {[0, 90, 180, 270].map((deg) => (
                <div
                  key={deg}
                  className="absolute left-1/2 top-1/2 w-2.5 h-2.5 rounded-full bg-yellow-500/80 shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),inset_0_-1px_1px_rgba(0,0,0,0.4)]"
                  style={{ transform: `translate(-50%, -50%) rotate(${deg}deg) translateY(-112px)` }}
                  aria-hidden
                />
              ))}

              {/* Subtle glass glare (stays aligned with dial) */}
              <div className="absolute inset-[14px] rounded-full overflow-hidden pointer-events-none">
                <div className="absolute inset-0 bg-[radial-gradient(150px_120px_at_60%_30%,rgba(255,255,255,0.08),rgba(255,255,255,0)_70%)]" />
              </div>
            </motion.div>

            {/* Needle (independent of dial rotation) */}
            <motion.div
              className="absolute inset-0 flex items-center justify-center"
              animate={{ rotate: [-6, 6, -4, 4, 0] }}
              transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
            >
              {/* North (red) triangle */}
              <div className="relative h-32 w-4">
                <div className="absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-full w-0 h-0 border-l-[8px] border-r-[8px] border-b-[92px] border-l-transparent border-r-transparent border-b-red-600 drop-shadow-[0_0_14px_rgba(255,0,0,0.6)]" />
                {/* South (white) triangle */}
                <div className="absolute left-1/2 -translate-x-1/2 top-1/2 w-0 h-0 border-l-[8px] border-r-[8px] border-t-[72px] border-l-transparent border-r-transparent border-t-neutral-200 drop-shadow-[0_0_10px_rgba(255,255,255,0.35)]" />
              </div>
            </motion.div>

            {/* Center cap above everything */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-yellow-400 shadow-[inset_0_1px_1px_rgba(255,255,255,0.7),inset_0_-2px_2px_rgba(0,0,0,0.35),0_0_16px_rgba(255,210,80,0.7)] ring-2 ring-yellow-600" />
          </div>

          {/* Label */}
          <motion.p
            className="mt-12 text-yellow-200/90 text-base font-semibold tracking-[0.35em]"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ repeat: Infinity, duration: 1.6 }}
          >
            Navigating...
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CompassLoader;
