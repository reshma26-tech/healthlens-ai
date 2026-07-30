import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BrainCircuit, CheckCircle2, XCircle } from "lucide-react";
import { getDailyQuiz, answerQuiz } from "../utils/api.js";

const FALLBACK_QUIZ = {
  question: "Does cracking your knuckles cause arthritis?",
  options: [
    { id: "a", text: "Yes, it definitely causes arthritis" },
    { id: "b", text: "No, there's no proven link" },
    { id: "c", text: "Only if you do it with your left hand" },
  ],
};

export default function DailyQuiz() {
  const [quiz, setQuiz] = useState(FALLBACK_QUIZ);
  const [selected, setSelected] = useState(null);
  const [result, setResult] = useState(null);

  useEffect(() => {
    getDailyQuiz()
      .then((res) => res?.question && setQuiz(res))
      .catch(() => {});
  }, []);

  const handleAnswer = async (id) => {
    if (selected) return;
    setSelected(id);
    try {
      const res = await answerQuiz(id);
      setResult(res);
    } catch {
      setResult({
        correct: id === "b",
        correct_id: "b",
        explanation:
          "Long-term studies found no meaningful link between knuckle cracking and arthritis.",
      });
    }
  };

  return (
    <section id="quiz" className="relative px-6 py-24">
      <div className="mx-auto max-w-3xl">
        <div className="mb-10 flex flex-col items-center text-center gap-3">
          <span className="eyebrow">
            <BrainCircuit className="h-3.5 w-3.5" /> Daily Health Myth Quiz
          </span>
          <h2 className="section-heading">Test Your Health Knowledge</h2>
          <p className="max-w-xl text-slate-400">
            A new myth-or-fact question every day, backed by real evidence.
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-card p-7 sm:p-9"
        >
          <p className="font-display text-xl text-white mb-6">
            {quiz.question}
          </p>
          <div className="grid gap-3">
            {quiz.options.map((opt) => {
              const isSelected = selected === opt.id;
              const isCorrect = result && opt.id === result.correct_id;
              const isWrongSelected =
                isSelected && result && !result.correct;
              return (
                <button
                  key={opt.id}
                  onClick={() => handleAnswer(opt.id)}
                  disabled={!!selected}
                  className={`flex items-center justify-between rounded-xl border px-5 py-4 text-left text-sm sm:text-base transition-colors ${
                    isCorrect
                      ? "border-verdict-true/50 bg-verdict-true/10 text-white"
                      : isWrongSelected
                      ? "border-verdict-false/50 bg-verdict-false/10 text-white"
                      : "border-white/10 bg-white/[0.02] text-slate-300 hover:border-lens-cyan/40"
                  }`}
                >
                  {opt.text}
                  {isCorrect && <CheckCircle2 className="h-5 w-5 text-verdict-true" />}
                  {isWrongSelected && <XCircle className="h-5 w-5 text-verdict-false" />}
                </button>
              );
            })}
          </div>

          <AnimatePresence>
            {result && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-6 overflow-hidden rounded-xl border border-white/10 bg-white/[0.02] p-5"
              >
                <p className="mb-1 font-display text-sm text-lens-cyan">
                  {result.correct ? "Correct! 🎉" : "Not quite."}
                </p>
                <p className="text-sm text-slate-400">{result.explanation}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
