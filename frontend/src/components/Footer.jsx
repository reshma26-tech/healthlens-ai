import { ScanEye, Github, Twitter, Linkedin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="relative border-t border-white/[0.06] px-6 py-12">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-lens-cyan to-lens-indigo">
              <ScanEye className="h-4 w-4 text-base-950" />
            </span>
            <span className="font-display text-white">
              HealthLens <span className="text-lens-cyan">AI</span>
            </span>
          </div>

          <p className="text-center text-sm text-slate-500">
            © {new Date().getFullYear()} HealthLens AI. For educational
            purposes only — not a substitute for professional medical advice.
          </p>

          <div className="flex items-center gap-3">
            {[Github, Twitter, Linkedin].map((Icon, i) => (
              <a
                key={i}
                href="#"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-slate-400 hover:text-lens-cyan hover:border-lens-cyan/40 transition-colors"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
