import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, ArrowRight, History, ArrowLeft } from "lucide-react";
import Loader from "../components/Loader.jsx";
import EmergencyWarning from "../components/EmergencyWarning.jsx";
import AnalysisResult from "../components/AnalysisResult.jsx";
import VoiceInputButton from "../components/VoiceInputButton.jsx";
import LensBackground from "../components/LensBackground.jsx";
import { analyzeClaim } from "../utils/api.js";
import { addToHistory, getHistory } from "../utils/history.js";

export default function AnalysisPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const claim = location.state?.claim;

  const [status, setStatus] = useState("loading"); // loading | emergency | result | error
  const [payload, setPayload] = useState(null);
  const [loaderStep, setLoaderStep] = useState(0);
  const [newClaim, setNewClaim] = useState("");
  const [history, setHistory] = useState([]);
  const stepTimer = useRef(null);

  useEffect(() => {
    setHistory(getHistory());
  }, []);

  useEffect(() => {
    if (!claim) {
      navigate("/");
      return;
    }

    setStatus("loading");
    setLoaderStep(0);
    stepTimer.current = setInterval(() => {
      setLoaderStep((s) => Math.min(s + 1, 4));
    }, 650);

    analyzeClaim(claim)
      .then((res) => {
        setPayload(res);
        if (res.type === "emergency") {
          setStatus("emergency");
        } else {
          setStatus("result");
          setHistory(addToHistory(claim));
        }
      })
      .catch(() => setStatus("error"))
      .finally(() => clearInterval(stepTimer.current));

    return () => clearInterval(stepTimer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [claim]);

  const goAnalyze = (value) => {
    const text = (value ?? newClaim).trim();
    if (!text) return;
    setNewClaim("");
    navigate("/analysis", { state: { claim: text } });
  };

  return (
    <div className="relative min-h-screen pt-24">
      <LensBackground className="opacity-40" />

      <div className="relative z-10 mx-auto max-w-5xl px-6 pt-6">
        <button
          onClick={() => navigate("/")}
          className="mb-6 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Home
        </button>

        <div className="glass-card flex items-center gap-2 rounded-full p-2 pl-5">
          <Search className="h-5 w-5 shrink-0 text-slate-400" />
          <input
            value={newClaim}
            onChange={(e) => setNewClaim(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && goAnalyze()}
            placeholder="Analyze another claim…"
            className="w-full bg-transparent py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none"
          />
          <VoiceInputButton onResult={(text) => setNewClaim(text)} />
          <button
            onClick={() => goAnalyze()}
            className="btn-primary !py-2.5 !px-5 whitespace-nowrap text-sm"
          >
            Analyze <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {history.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 font-mono uppercase tracking-wide mr-1">
              <History className="h-3.5 w-3.5" /> Recent:
            </span>
            {history.slice(0, 6).map((item) => (
              <button
                key={item}
                onClick={() => goAnalyze(item)}
                className="chip !text-xs !py-1.5"
              >
                {item}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="relative z-10 mt-8">
        {status === "loading" && <Loader step={loaderStep} />}
        {status === "emergency" && <EmergencyWarning data={payload} />}
        {status === "result" && <AnalysisResult data={payload.data} />}
        {status === "error" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mx-auto max-w-lg px-6 py-24 text-center"
          >
            <p className="font-display text-xl text-white mb-2">
              Something went wrong
            </p>
            <p className="text-slate-400 text-sm">
              We couldn't reach HealthLens AI right now. Please check that the
              backend server is running and try again.
            </p>
            <button onClick={() => navigate("/")} className="btn-ghost mt-6">
              Back to Home
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
