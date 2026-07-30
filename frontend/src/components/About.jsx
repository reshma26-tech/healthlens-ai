import { motion } from "framer-motion";
import { ScanEye, Target, Sparkles, ShieldCheck } from "lucide-react";

const PILLARS = [
  {
    icon: Target,
    title: "Our Mission",
    text: "Misinformation about health spreads faster than facts. HealthLens AI exists to slow that down — giving anyone, anywhere, an instant, evidence-based second opinion on the health claims they encounter every day.",
  },
  {
    icon: Sparkles,
    title: "How It Works",
    text: "A carefully engineered prompt guides a large language model to reason like a rigorous evidence reviewer — separating verdict, evidence strength, and risk, instead of a flat 'true or false' answer.",
  },
  {
    icon: ShieldCheck,
    title: "Built Responsibly",
    text: "Every analysis carries safety guidance, doctor-consultation triggers, and an educational disclaimer. HealthLens AI is designed to inform, never to diagnose or replace professional care.",
  },
];

export default function About() {
  return (
    <section id="about" className="relative px-6 py-24">
      <div className="mx-auto max-w-6xl">
        <div className="mb-14 flex flex-col items-center text-center gap-3">
          <span className="eyebrow">
            <ScanEye className="h-3.5 w-3.5" /> About HealthLens AI
          </span>
          <h2 className="section-heading max-w-2xl">
            An AI Lens for a World Full of Health Claims
          </h2>
          <p className="max-w-2xl text-slate-400">
            HealthLens AI combines large language models with structured
            prompt engineering to turn viral health claims into clear,
            evidence-based reports — built for a hackathon, designed like a
            product.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {PILLARS.map(({ icon: Icon, title, text }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="glass-card p-7"
            >
              <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-lens-cyan/10 text-lens-cyan">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="font-display text-lg text-white mb-2">{title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{text}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
