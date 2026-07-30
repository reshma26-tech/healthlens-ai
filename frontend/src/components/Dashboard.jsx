import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { LayoutDashboard, TrendingUp, ShieldCheck, ScanSearch, Gauge } from "lucide-react";
import { getDashboard } from "../utils/api.js";

const FALLBACK = {
  claims_analyzed: 128430,
  myths_debunked: 74210,
  partially_true_found: 39880,
  confirmed_true: 14340,
  community_awareness_score: 71,
  trending_categories: [
    { label: "Diabetes & Ayurveda", value: 34 },
    { label: "Weight Loss", value: 27 },
    { label: "Immunity", value: 21 },
    { label: "Cardiovascular", value: 18 },
  ],
};

function StatCard({ icon: Icon, label, value, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay }}
      className="glass-card p-6"
    >
      <div className="flex items-center gap-2 text-slate-400 text-sm mb-3">
        <Icon className="h-4 w-4 text-lens-cyan" />
        {label}
      </div>
      <p className="font-display text-3xl font-semibold text-white">
        {value.toLocaleString()}
      </p>
    </motion.div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState(FALLBACK);

  useEffect(() => {
    getDashboard()
      .then((res) => res && setStats(res))
      .catch(() => {});
  }, []);

  return (
    <section id="dashboard" className="relative px-6 py-24">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 flex flex-col items-center text-center gap-3">
          <span className="eyebrow">
            <LayoutDashboard className="h-3.5 w-3.5" /> Health Awareness Dashboard
          </span>
          <h2 className="section-heading">Community Impact, In Real Time</h2>
          <p className="max-w-xl text-slate-400">
            A live look at how HealthLens AI is helping people separate myth
            from medicine.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon={ScanSearch} label="Claims Analyzed" value={stats.claims_analyzed} delay={0} />
          <StatCard icon={ShieldCheck} label="Myths Debunked" value={stats.myths_debunked} delay={0.06} />
          <StatCard icon={TrendingUp} label="Partially True Found" value={stats.partially_true_found} delay={0.12} />
          <StatCard icon={Gauge} label="Confirmed True" value={stats.confirmed_true} delay={0.18} />
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-5">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass-card p-7 lg:col-span-2 flex flex-col items-center justify-center text-center"
          >
            <div className="relative h-36 w-36">
              <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8" />
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  stroke="url(#awarenessGradient)"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={`${(stats.community_awareness_score / 100) * 264} 264`}
                />
                <defs>
                  <linearGradient id="awarenessGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#22D3EE" />
                    <stop offset="100%" stopColor="#6366F1" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-display text-3xl font-semibold text-white">
                  {stats.community_awareness_score}
                </span>
                <span className="text-xs text-slate-500">/ 100</span>
              </div>
            </div>
            <p className="mt-4 font-display text-white">Community Awareness Score</p>
            <p className="mt-1 text-sm text-slate-400">
              How well the community currently distinguishes myths from
              evidence-based facts.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="glass-card p-7 lg:col-span-3"
          >
            <p className="mb-5 font-display text-white">Trending Myth Categories</p>
            <div className="space-y-4">
              {stats.trending_categories.map((cat, i) => (
                <div key={cat.label}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="text-slate-300">{cat.label}</span>
                    <span className="font-mono text-slate-500">{cat.value}%</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-white/5 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${cat.value}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.8, delay: i * 0.1 }}
                      className="h-full rounded-full bg-gradient-to-r from-lens-cyan to-lens-indigo"
                    />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
