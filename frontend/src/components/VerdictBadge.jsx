const VERDICT_STYLES = {
  True: "bg-verdict-true/15 text-verdict-true border-verdict-true/30",
  "Partially True": "bg-verdict-partial/15 text-verdict-partial border-verdict-partial/30",
  False: "bg-verdict-false/15 text-verdict-false border-verdict-false/30",
  Misleading: "bg-verdict-partial/15 text-verdict-partial border-verdict-partial/30",
};

const RISK_STYLES = {
  Low: "bg-verdict-true/15 text-verdict-true border-verdict-true/30",
  Moderate: "bg-verdict-partial/15 text-verdict-partial border-verdict-partial/30",
  High: "bg-verdict-false/15 text-verdict-false border-verdict-false/30",
};

const EVIDENCE_STYLES = {
  Strong: "bg-verdict-true/15 text-verdict-true border-verdict-true/30",
  Moderate: "bg-lens-cyan/15 text-lens-cyan border-lens-cyan/30",
  Limited: "bg-verdict-partial/15 text-verdict-partial border-verdict-partial/30",
  "No Reliable Evidence": "bg-verdict-false/15 text-verdict-false border-verdict-false/30",
};

export function VerdictPill({ value }) {
  const style = VERDICT_STYLES[value] || VERDICT_STYLES["Misleading"];
  return (
    <span
      className={`inline-flex items-center rounded-full border px-4 py-1.5 text-sm font-semibold font-mono ${style}`}
    >
      {value}
    </span>
  );
}

export function RiskPill({ value }) {
  const style = RISK_STYLES[value] || RISK_STYLES.Moderate;
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold font-mono uppercase tracking-wide ${style}`}
    >
      {value} Risk
    </span>
  );
}

export function EvidencePill({ value }) {
  const style = EVIDENCE_STYLES[value] || EVIDENCE_STYLES.Moderate;
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold font-mono uppercase tracking-wide ${style}`}
    >
      {value}
    </span>
  );
}
