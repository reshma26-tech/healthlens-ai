import { motion } from "framer-motion";

const STEPS = [
  "Parsing claim…",
  "Cross-referencing WHO / NIH / ICMR sources…",
  "Weighing evidence strength…",
  "Assessing risk & safety guidance…",
  "Compiling your report…",
];

export default function Loader({ step = 0 }) {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
      <div className="relative h-40 w-40">
        <motion.div
          className="absolute inset-0 rounded-full border-2 border-lens-cyan/30"
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
        />
        <motion.div
          className="absolute inset-4 rounded-full border-2 border-dashed border-lens-indigo/40"
          animate={{ rotate: -360 }}
          transition={{ repeat: Infinity, duration: 5, ease: "linear" }}
        />
        <div className="absolute inset-10 rounded-full bg-gradient-to-br from-lens-cyan/30 to-lens-indigo/20 blur-lg" />
        <div className="absolute inset-12 rounded-full border border-lens-cyan/50 overflow-hidden">
          <motion.div
            className="absolute inset-x-0 h-1/2 bg-gradient-to-b from-transparent via-lens-cyan/50 to-transparent"
            animate={{ y: ["-100%", "200%"] }}
            transition={{ repeat: Infinity, duration: 1.6, ease: "linear" }}
          />
        </div>
      </div>

      <p className="mt-8 font-display text-lg text-white">
        HealthLens AI is analyzing your claim
      </p>
      <motion.p
        key={step}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-2 font-mono text-sm text-lens-cyan"
      >
        {STEPS[Math.min(step, STEPS.length - 1)]}
      </motion.p>
    </div>
  );
}
