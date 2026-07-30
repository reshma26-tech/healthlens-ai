import { motion } from "framer-motion";
import {
  Quote,
  Gauge,
  FlaskConical,
  BookOpenCheck,
  Users,
  ShieldAlert,
  Stethoscope,
  HeartHandshake,
  Link2,
  Info,
  Sparkles,
  ScanEye,
  Apple,
  BadgeCheck,
  Flag,
} from "lucide-react";
import { VerdictPill, RiskPill, EvidencePill } from "./VerdictBadge.jsx";
import { useNavigate } from "react-router-dom";

function Card({ icon: Icon, title, accent = "cyan", children, delay = 0, className = "" }) {
  const accentMap = {
    cyan: "text-lens-cyan bg-lens-cyan/10",
    indigo: "text-lens-indigo bg-lens-indigo/10",
    green: "text-verdict-true bg-verdict-true/10",
    amber: "text-verdict-partial bg-verdict-partial/10",
    red: "text-verdict-false bg-verdict-false/10",
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.45, delay }}
      className={`glass-card p-6 sm:p-7 ${className}`}
    >
      <div className="flex items-center gap-3 mb-4">
        <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${accentMap[accent]}`}>
          <Icon className="h-4 w-4" />
        </span>
        <h3 className="font-display text-base sm:text-lg font-semibold text-white">
          {title}
        </h3>
      </div>
      <div className="text-sm sm:text-[15px] leading-relaxed text-slate-300">
        {children}
      </div>
    </motion.div>
  );
}

export default function AnalysisResult({ data }) {
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-5xl px-6 pb-24">
      {/* Header summary */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card relative overflow-hidden p-8 sm:p-10 mb-8"
      >
        <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-lens-cyan/10 blur-3xl" />
        <div className="relative flex flex-col gap-5">
          <span className="eyebrow">
            <ScanEye className="h-3.5 w-3.5" /> HealthLens Analysis
          </span>
          <div className="flex items-start gap-3">
            <Quote className="mt-1 h-6 w-6 shrink-0 text-lens-cyan/70" />
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-white leading-snug">
              "{data.claim}"
            </h1>
          </div>
          <p className="text-slate-400">{data.verdict_summary}</p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <VerdictPill value={data.verdict} />
            <EvidencePill value={data.evidence_strength} />
            <RiskPill value={data.risk_level} />
            {typeof data.health_awareness_score === "number" && (
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs font-mono text-slate-300">
                <Gauge className="h-3.5 w-3.5 text-lens-cyan" />
                Awareness score: {data.health_awareness_score}/100
              </span>
            )}
            {typeof data.confidence_score === "number" && (
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs font-mono text-slate-300">
                <BadgeCheck className="h-3.5 w-3.5 text-lens-cyan" />
                Confidence: {data.confidence_score}/100
              </span>
            )}
          </div>
          {data.tags?.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {data.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-white/[0.04] px-3 py-1 text-xs text-slate-400 border border-white/[0.06]"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </motion.div>

      <div className="grid gap-6 sm:grid-cols-2">
        {data.nutritional_benefits && (
          <Card icon={Apple} title="Nutritional Benefits" accent="green" delay={0} className="sm:col-span-2">
            <p>{data.nutritional_benefits}</p>
          </Card>
        )}

        <Card icon={FlaskConical} title="Scientific Explanation" accent="cyan" delay={0.02} className="sm:col-span-2">
          <p>{data.scientific_explanation}</p>
        </Card>

        <Card icon={Sparkles} title="Simple Explanation" accent="indigo" delay={0.04}>
          <p>{data.simple_explanation}</p>
        </Card>

        <Card icon={Users} title="Why This Myth Spreads" accent="amber" delay={0.06}>
          <p>{data.why_myth_spreads}</p>
        </Card>

        <Card icon={ShieldAlert} title="Risks of Believing This" accent="red" delay={0.08}>
          <ul className="space-y-2">
            {(data.risks_of_believing || []).map((risk, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-verdict-false" />
                {risk}
              </li>
            ))}
          </ul>
        </Card>

        <Card icon={HeartHandshake} title="Safe Recommendation" accent="green" delay={0.1}>
          <p>{data.safe_recommendation}</p>
        </Card>

        <Card icon={Stethoscope} title="When to Consult a Doctor" accent="cyan" delay={0.12} className="sm:col-span-2">
          <p>{data.when_to_consult_doctor}</p>
        </Card>

        <Card icon={Link2} title="Related Myths" accent="indigo" delay={0.14}>
          <div className="flex flex-wrap gap-2">
            {(data.related_myths || []).map((myth) => (
              <button
                key={myth}
                onClick={() => navigate("/analysis", { state: { claim: myth } })}
                className="chip !text-xs"
              >
                {myth}
              </button>
            ))}
          </div>
        </Card>

        <Card icon={BookOpenCheck} title="Trusted References" accent="green" delay={0.16}>
          <ul className="space-y-2">
            {(data.trusted_references || []).map((ref, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-lens-cyan" />
                {ref}
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {data.final_conclusion && (
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.45, delay: 0.18 }}
          className="glass-card relative overflow-hidden mt-6 p-6 sm:p-7 border-lens-cyan/20"
        >
          <div className="absolute -left-10 -bottom-10 h-40 w-40 rounded-full bg-lens-indigo/10 blur-3xl" />
          <div className="relative flex items-center gap-3 mb-4">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-lens-cyan/20 to-lens-indigo/20 text-lens-cyan">
              <Flag className="h-4 w-4" />
            </span>
            <h3 className="font-display text-base sm:text-lg font-semibold text-white">
              Final Conclusion
            </h3>
          </div>
          <p className="relative text-sm sm:text-[15px] leading-relaxed text-slate-200">
            {data.final_conclusion}
          </p>
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        className="mt-8 flex items-start gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5 text-xs text-slate-500"
      >
        <Info className="h-4 w-4 shrink-0 text-slate-500 mt-0.5" />
        <p>{data.disclaimer}</p>
      </motion.div>
    </div>
  );
}
