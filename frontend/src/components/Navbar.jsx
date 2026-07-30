import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Moon, Sun, ScanEye } from "lucide-react";
import { useTheme } from "../context/ThemeContext.jsx";

const LINKS = [
  { label: "Home", to: "/#home" },
  { label: "Myth Library", to: "/#myth-library" },
  { label: "Dashboard", to: "/#dashboard" },
  { label: "Daily Quiz", to: "/#quiz" },
  { label: "About", to: "/#about" },
  { label: "FAQ", to: "/#faq" },
  { label: "Contact", to: "/#contact" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleNav = (to) => {
    setOpen(false);
    const [path, hash] = to.split("#");
    if (location.pathname !== (path || "/")) {
      navigate(to);
      return;
    }
    if (hash) {
      const el = document.getElementById(hash);
      el?.scrollIntoView({ behavior: "smooth" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-base-950/80 backdrop-blur-xl border-b border-white/[0.06]"
          : "bg-transparent"
      }`}
    >
      <nav className="max-w-7xl mx-auto flex items-center justify-between px-6 lg:px-10 h-18 py-4">
        <button
          onClick={() => handleNav("/#home")}
          className="flex items-center gap-2.5 group"
        >
          <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-lens-cyan to-lens-indigo shadow-glow">
            <ScanEye className="h-5 w-5 text-base-950" strokeWidth={2.4} />
          </span>
          <span className="font-display text-lg font-semibold text-white tracking-tight">
            HealthLens<span className="text-lens-cyan"> AI</span>
          </span>
        </button>

        <div className="hidden lg:flex items-center gap-1">
          {LINKS.map((link) => (
            <button
              key={link.label}
              onClick={() => handleNav(link.to)}
              className="px-4 py-2 text-sm text-slate-300 hover:text-white transition-colors rounded-full hover:bg-white/5"
            >
              {link.label}
            </button>
          ))}
        </div>

        <div className="hidden lg:flex items-center gap-3">
          <button
            onClick={toggleTheme}
            aria-label="Toggle dark mode"
            className="h-10 w-10 rounded-full border border-white/10 flex items-center justify-center text-slate-300 hover:text-lens-cyan hover:border-lens-cyan/40 transition-colors"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
          <button
            onClick={() => handleNav("/#home")}
            className="btn-primary !py-2.5 !px-5 text-sm"
          >
            Analyze a Claim
          </button>
        </div>

        <button
          className="lg:hidden text-slate-200"
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="lg:hidden overflow-hidden bg-base-950/95 backdrop-blur-xl border-b border-white/[0.06]"
          >
            <div className="flex flex-col px-6 py-4 gap-1">
              {LINKS.map((link) => (
                <button
                  key={link.label}
                  onClick={() => handleNav(link.to)}
                  className="text-left px-3 py-3 text-slate-300 hover:text-white rounded-lg hover:bg-white/5"
                >
                  {link.label}
                </button>
              ))}
              <button
                onClick={toggleTheme}
                className="text-left px-3 py-3 text-slate-300 hover:text-white rounded-lg hover:bg-white/5 flex items-center gap-2"
              >
                {theme === "dark" ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
                Toggle {theme === "dark" ? "light" : "dark"} mode
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
