import { useState } from "react";
import { motion } from "framer-motion";
import { Search, ArrowRight, ShieldCheck, Activity, FlaskConical, HeartPulse } from "lucide-react";
import { useNavigate } from "react-router-dom";
import LensBackground from "./LensBackground.jsx";
import VoiceInputButton from "./VoiceInputButton.jsx";

const EXAMPLES = [
  { icon: "🌿", label: "Turmeric cures diabetes" },
  { icon: "🍋", label: "Lemon water burns fat" },
  { icon: "🩸", label: "Papaya leaf cures dengue" },
  { icon: "🧄", label: "Garlic cures BP" },
];

const TRUST_ITEMS = [
  { icon: ShieldCheck, label: "Evidence-Based Analysis" },
  { icon: Activity, label: "AI Risk Assessment" },
  { icon: FlaskConical, label: "Scientific Explanation" },
  { icon: HeartPulse, label: "Safe Health Guidance" },
];

export default function Hero() {
  const [claim, setClaim] = useState("");
  const navigate = useNavigate();

  const goAnalyze = (value) => {
    const text = (value ?? claim).trim();
    if (!text) return;
    navigate("/analysis", { state: { claim: text } });
  };

  return (
    <section
      id="home"
      className="relative flex min-h-screen w-full items-center justify-center pt-28 pb-20 px-6"
    >
      <LensBackground />

      <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center text-center">
        <motion.span
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="eyebrow mb-6"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-lens-cyan animate-pulse-slow" />
          AI-Powered Health Claim Verification
        </motion.span>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.05 }}
          className="font-display text-5xl sm:text-6xl md:text-7xl font-semibold tracking-tight text-white"
        >
          HealthLens <span className="text-lens-cyan">AI</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.12 }}
          className="mt-4 font-display text-xl sm:text-2xl text-slate-300"
        >
          See Beyond the Health Claim.
        </motion.p>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.18 }}
          className="mt-5 max-w-2xl text-base sm:text-lg text-slate-400"
        >
          Type any health claim, home remedy, or viral wellness tip.
          HealthLens AI cross-checks it against scientific evidence from WHO,
          NIH, CDC, and ICMR — and shows you the full picture in seconds.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.26 }}
          className="glass-card mt-10 flex w-full max-w-2xl items-center gap-2 rounded-full p-2 pl-5"
        >
          <Search className="h-5 w-5 shrink-0 text-slate-400" />
          <input
            value={claim}
            onChange={(e) => setClaim(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && goAnalyze()}
            placeholder="Enter a health claim… e.g. Does honey cure a cough?"
            className="w-full bg-transparent py-3 text-sm sm:text-base text-white placeholder:text-slate-500 focus:outline-none"
          />
          <VoiceInputButton onResult={(text) => setClaim(text)} />
          <button
            onClick={() => goAnalyze()}
            className="btn-primary !py-3 !px-6 whitespace-nowrap text-sm sm:text-base"
          >
            Analyze Claim
            <ArrowRight className="h-4 w-4" />
          </button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.35 }}
          className="mt-7 flex flex-wrap items-center justify-center gap-3"
        >
          <span className="text-xs uppercase tracking-widest text-slate-500 font-mono mr-1">
            Try:
          </span>
          {EXAMPLES.map((ex) => (
            <button
              key={ex.label}
              onClick={() => goAnalyze(ex.label)}
              className="chip"
            >
              <span>{ex.icon}</span>
              {ex.label}
            </button>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mt-16 grid w-full grid-cols-2 gap-4 sm:grid-cols-4 border-t border-white/[0.06] pt-8"
        >
          {TRUST_ITEMS.map(({ icon: Icon, label }) => (
            <div
              key={label}
              className="flex flex-col items-center gap-2 text-slate-400"
            >
              <Icon className="h-5 w-5 text-lens-cyan" />
              <span className="text-xs sm:text-sm text-center">{label}</span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
