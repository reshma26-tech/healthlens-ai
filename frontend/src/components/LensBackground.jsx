import { motion } from "framer-motion";

/**
 * The HealthLens signature visual: a literal "lens" — concentric aperture
 * rings with a slow rotating iris and a vertical scan sweep, evoking a
 * camera/microscope lens examining a claim. Purely decorative, aria-hidden.
 */
export default function LensBackground({ className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      <div className="absolute inset-0 bg-lens-radial" />
      <div className="absolute inset-0 bg-grid-lines bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_30%,black,transparent)]" />

      <div className="absolute left-1/2 top-[38%] -translate-x-1/2 -translate-y-1/2">
        <div className="relative h-[560px] w-[560px] sm:h-[720px] sm:w-[720px]">
          {/* Outer aperture ring */}
          <motion.div
            className="absolute inset-0 rounded-full border border-lens-cyan/20"
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 40, ease: "linear" }}
          >
            {Array.from({ length: 24 }).map((_, i) => (
              <span
                key={i}
                className="absolute left-1/2 top-0 h-3 w-px bg-lens-cyan/30"
                style={{
                  transform: `rotate(${i * 15}deg) translateY(0)`,
                  transformOrigin: "0 280px",
                }}
              />
            ))}
          </motion.div>

          {/* Mid ring */}
          <motion.div
            className="absolute inset-[70px] rounded-full border border-lens-indigo/25"
            animate={{ rotate: -360 }}
            transition={{ repeat: Infinity, duration: 30, ease: "linear" }}
          />

          {/* Inner iris ring */}
          <motion.div
            className="absolute inset-[150px] rounded-full border-2 border-lens-cyan/30"
            animate={{ scale: [1, 1.04, 1] }}
            transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
          />

          {/* Core glow */}
          <div className="absolute inset-[210px] rounded-full bg-gradient-to-br from-lens-cyan/30 to-lens-indigo/20 blur-2xl" />

          {/* Crosshair */}
          <div className="absolute left-1/2 top-0 h-full w-px bg-gradient-to-b from-transparent via-lens-cyan/10 to-transparent -translate-x-1/2" />
          <div className="absolute top-1/2 left-0 w-full h-px bg-gradient-to-r from-transparent via-lens-cyan/10 to-transparent -translate-y-1/2" />

          {/* Scan sweep */}
          <div className="absolute inset-[150px] rounded-full overflow-hidden">
            <motion.div
              className="absolute inset-x-0 h-1/3 bg-gradient-to-b from-transparent via-lens-cyan/25 to-transparent"
              animate={{ y: ["-100%", "220%"] }}
              transition={{ repeat: Infinity, duration: 3.2, ease: "linear" }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
