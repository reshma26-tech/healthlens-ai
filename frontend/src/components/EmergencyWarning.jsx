import { motion } from "framer-motion";
import { AlertTriangle, PhoneCall } from "lucide-react";
import { Link } from "react-router-dom";

export default function EmergencyWarning({ data }) {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center px-6 text-center">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="glass-card w-full border-verdict-false/40 p-8 sm:p-10"
      >
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-verdict-false/15">
          <AlertTriangle className="h-8 w-8 text-verdict-false" />
        </div>
        <h2 className="font-display text-2xl font-semibold text-white">
          This looks like a medical emergency
        </h2>
        <p className="mt-3 text-slate-400">{data?.message}</p>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {Object.entries(data?.emergency_numbers || {}).map(
            ([region, number]) => (
              <div
                key={region}
                className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-3"
              >
                <p className="text-xs uppercase tracking-wide text-slate-500">
                  {region}
                </p>
                <p className="mt-1 flex items-center justify-center gap-1 font-mono text-white">
                  <PhoneCall className="h-3.5 w-3.5 text-verdict-false" />
                  {number}
                </p>
              </div>
            )
          )}
        </div>

        <p className="mt-6 text-sm text-slate-500">
          HealthLens AI cannot analyze urgent symptoms — please contact
          emergency services or go to your nearest hospital right away.
        </p>

        <Link to="/" className="btn-ghost mt-8 inline-flex">
          Back to Home
        </Link>
      </motion.div>
    </div>
  );
}
