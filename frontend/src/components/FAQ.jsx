import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HelpCircle, ChevronDown } from "lucide-react";

const FAQS = [
  {
    q: "Is HealthLens AI a substitute for a doctor?",
    a: "No. HealthLens AI is an educational tool that fact-checks popular health claims against scientific evidence. It never diagnoses conditions or replaces professional medical advice — always consult a qualified healthcare provider for personal medical decisions.",
  },
  {
    q: "Where does HealthLens AI get its evidence from?",
    a: "Analyses are grounded in guidance and research from bodies like WHO, NIH, CDC, ICMR, and peer-reviewed literature indexed on PubMed. The AI is instructed to reference only real, well-known institutions rather than fabricated studies.",
  },
  {
    q: "What happens if I describe an emergency symptom instead of a claim?",
    a: "HealthLens AI automatically detects emergency-sounding input (like chest pain or difficulty breathing) and immediately shows emergency guidance and contact numbers instead of running a myth analysis.",
  },
  {
    q: "How is the 'Verdict' decided?",
    a: "Claims are rarely 100% true or false. The verdict reflects the balance of current evidence — True, Partially True, False, or Misleading — alongside a separate Evidence Strength rating so you can see both the conclusion and how confident it is.",
  },
  {
    q: "Can I use HealthLens AI on my phone, hands-free?",
    a: "Yes — the search bar supports voice input via your browser's speech recognition, and the entire interface is fully responsive and touch-friendly.",
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section id="faq" className="relative px-6 py-24">
      <div className="mx-auto max-w-3xl">
        <div className="mb-10 flex flex-col items-center text-center gap-3">
          <span className="eyebrow">
            <HelpCircle className="h-3.5 w-3.5" /> FAQ
          </span>
          <h2 className="section-heading">Frequently Asked Questions</h2>
        </div>

        <div className="space-y-3">
          {FAQS.map((item, i) => {
            const isOpen = openIndex === i;
            return (
              <motion.div
                key={item.q}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.04 }}
                className="glass-card overflow-hidden"
              >
                <button
                  onClick={() => setOpenIndex(isOpen ? -1 : i)}
                  className="flex w-full items-center justify-between gap-4 p-5 sm:p-6 text-left"
                >
                  <span className="font-display text-white">{item.q}</span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-lens-cyan transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <p className="px-5 pb-6 sm:px-6 text-sm text-slate-400 leading-relaxed">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
