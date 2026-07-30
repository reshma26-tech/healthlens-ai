import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Library, ArrowUpRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getMyths } from "../utils/api.js";
import { VerdictPill } from "./VerdictBadge.jsx";

const FALLBACK_MYTHS = [
  { id: "1", claim: "Turmeric cures diabetes", verdict: "Partially True", risk_level: "Moderate", tags: ["Diabetes"] },
  { id: "2", claim: "Papaya leaf cures dengue", verdict: "Partially True", risk_level: "Moderate", tags: ["Dengue"] },
  { id: "3", claim: "Lemon water burns fat", verdict: "False", risk_level: "Low", tags: ["Weight Loss"] },
  { id: "4", claim: "Garlic cures high blood pressure", verdict: "Partially True", risk_level: "Moderate", tags: ["Cardiovascular"] },
  { id: "5", claim: "Cracking knuckles causes arthritis", verdict: "False", risk_level: "Low", tags: ["Joints"] },
  { id: "6", claim: "Sugar makes children hyperactive", verdict: "False", risk_level: "Low", tags: ["Children"] },
];

export default function MythLibrary() {
  const [myths, setMyths] = useState(FALLBACK_MYTHS);
  const navigate = useNavigate();

  useEffect(() => {
    getMyths()
      .then((res) => res.myths?.length && setMyths(res.myths))
      .catch(() => {});
  }, []);

  return (
    <section id="myth-library" className="relative px-6 py-24">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 flex flex-col items-center text-center gap-3">
          <span className="eyebrow">
            <Library className="h-3.5 w-3.5" /> Myth Library
          </span>
          <h2 className="section-heading">Commonly Searched Health Claims</h2>
          <p className="max-w-xl text-slate-400">
            Browse previously fact-checked claims, or click any one to see the
            full HealthLens breakdown.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {myths.map((myth, i) => (
            <motion.button
              key={myth.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.4, delay: (i % 3) * 0.06 }}
              onClick={() => navigate("/analysis", { state: { claim: myth.claim } })}
              className="glass-card group flex flex-col items-start gap-4 p-6 text-left hover:border-lens-cyan/40 transition-colors"
            >
              <div className="flex w-full items-start justify-between gap-3">
                <VerdictPill value={myth.verdict} />
                <ArrowUpRight className="h-4 w-4 text-slate-500 group-hover:text-lens-cyan transition-colors" />
              </div>
              <p className="font-display text-lg text-white leading-snug">
                {myth.claim}
              </p>
              <div className="flex flex-wrap gap-2">
                {(myth.tags || []).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-white/[0.04] px-3 py-1 text-xs text-slate-400"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}
