"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Compass, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";

interface NavbarProps {
  onLogoClick: () => void;
  onStartPlanning: () => void;
  onStartSurpriseTrip: () => void;
  showCta: boolean;
}

export function Navbar({ onLogoClick, onStartPlanning, onStartSurpriseTrip, showCta }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="fixed top-0 z-50 w-full"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <div
          className={`flex w-full items-center justify-between rounded-full border px-4 py-2.5 backdrop-blur-xl transition-all duration-500 sm:px-6 ${
            scrolled
              ? "border-white/80 bg-white/90 shadow-lg"
              : "border-white/70 bg-white/80 shadow-soft"
          }`}
        >
          {/* Logo */}
          <button
            onClick={onLogoClick}
            className="flex items-center gap-2 transition-transform duration-200 hover:scale-105 active:scale-95"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-coral to-orange-400 text-white shadow-md transition-shadow hover:shadow-lg">
              <Compass className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              Viajes<span className="text-coral">AI</span>
            </span>
          </button>

          {/* Desktop nav */}
          <div className="hidden items-center gap-6 md:flex">
            <button
              onClick={onLogoClick}
              className="relative text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 after:absolute after:-bottom-1 after:left-0 after:h-0.5 after:w-0 after:rounded-full after:bg-coral after:transition-all after:duration-300 hover:after:w-full"
            >
              Inicio
            </button>
            <button
              onClick={onStartPlanning}
              className="relative text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 after:absolute after:-bottom-1 after:left-0 after:h-0.5 after:w-0 after:rounded-full after:bg-coral after:transition-all after:duration-300 hover:after:w-full"
            >
              Planificar
            </button>
            <AnimatePresence>
              {showCta && (
                <motion.div className="flex items-center gap-3">
                  <motion.button
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    onClick={onStartSurpriseTrip}
                    className="flex items-center gap-2 rounded-full border border-sea/30 px-5 py-2 text-sm font-semibold text-sea transition-all duration-200 hover:bg-sea/5 hover:scale-105 active:scale-95"
                  >
                    <Compass className="h-4 w-4" />
                    Viaje sorpresa
                  </motion.button>
                  <motion.button
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    onClick={onStartPlanning}
                    className="rounded-full bg-gradient-to-r from-coral to-orange-400 px-5 py-2 text-sm font-semibold text-white shadow-md transition-all duration-200 hover:shadow-lg hover:scale-105 active:scale-95"
                  >
                    Crear mi viaje ✨
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-600 transition-all duration-200 hover:bg-slate-100 active:scale-90 md:hidden"
          >
            <motion.div
              animate={{ rotate: menuOpen ? 90 : 0 }}
              transition={{ duration: 0.2 }}
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </motion.div>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="mx-4 mt-1 rounded-2xl border border-white/70 bg-white/90 p-4 shadow-lg backdrop-blur-xl md:hidden sm:mx-6"
          >
            <div className="flex flex-col gap-1">
              <button
                onClick={() => { onLogoClick(); setMenuOpen(false); }}
                className="rounded-xl px-4 py-3 text-left text-sm font-medium text-slate-700 transition-all duration-200 hover:bg-coral/5 hover:text-coral"
              >
                Inicio
              </button>
              <button
                onClick={() => { onStartPlanning(); setMenuOpen(false); }}
                className="rounded-xl px-4 py-3 text-left text-sm font-medium text-slate-700 transition-all duration-200 hover:bg-coral/5 hover:text-coral"
              >
                Planificar viaje
              </button>
              <button
                onClick={() => { onStartSurpriseTrip(); setMenuOpen(false); }}
                className="flex items-center gap-2 rounded-xl px-4 py-3 text-left text-sm font-medium text-slate-700 transition-all duration-200 hover:bg-sea/5 hover:text-sea"
              >
                <Compass className="h-4 w-4" />
                Viaje sorpresa
              </button>
              <button
                onClick={() => { onStartPlanning(); setMenuOpen(false); }}
                className="mt-2 rounded-full bg-gradient-to-r from-coral to-orange-400 px-5 py-3 text-center text-sm font-semibold text-white shadow-md transition-all duration-200 active:scale-95"
              >
                Crear mi viaje ✨
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
