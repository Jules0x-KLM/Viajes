"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, CheckCircle2 } from "lucide-react";

const STEPS = [
  { label: "Analizando preferencias del viajero", pct: 15 },
  { label: "Buscando destinos compatibles con el presupuesto", pct: 30 },
  { label: "Evaluando opciones de vuelos y transporte", pct: 50 },
  { label: "Seleccionando hoteles y alojamientos óptimos", pct: 68 },
  { label: "Curating restaurantes y experiencias locales", pct: 82 },
  { label: "Construyendo itinerario día por día", pct: 94 },
  { label: "Finalizando y optimizando el plan", pct: 100 },
];

const STEP_DURATION = 2200;

interface AiProgressProps {
  destination: string;
}

export function AiProgress({ destination }: AiProgressProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const target = STEPS[stepIndex]?.pct ?? 100;
    const prev = stepIndex === 0 ? 0 : (STEPS[stepIndex - 1]?.pct ?? 0);
    const duration = STEP_DURATION;
    const start = Date.now();

    const raf = requestAnimationFrame(function tick() {
      const elapsed = Date.now() - start;
      const t = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(prev + (target - prev) * eased));
      if (t < 1) requestAnimationFrame(tick);
    });

    const timer = setTimeout(() => {
      if (stepIndex < STEPS.length - 1) setStepIndex((s) => s + 1);
    }, duration);

    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [stepIndex]);

  const currentStep = STEPS[stepIndex];

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-6 text-center">
      {/* Icon */}
      <div className="relative mb-8">
        <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-coral to-orange-400 text-white shadow-xl">
          <Sparkles className="h-9 w-9" />
        </div>
        <motion.div
          className="absolute -inset-2 rounded-3xl"
          animate={{ boxShadow: ["0 0 0 0px rgba(255,107,71,0.3)", "0 0 0 12px rgba(255,107,71,0)", "0 0 0 0px rgba(255,107,71,0)"] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      </div>

      <h2 className="mb-2 text-3xl font-semibold tracking-tight text-slate-900">
        Diseñando tu viaje a {destination}
      </h2>
      <p className="mb-10 text-sm text-slate-500">
        La IA esta construyendo un plan personalizado. Esto puede tomar unos segundos.
      </p>

      {/* Percentage */}
      <div className="mb-4 text-5xl font-bold tabular-nums text-slate-900">
        <motion.span key={progress} initial={{ opacity: 0.6, y: 4 }} animate={{ opacity: 1, y: 0 }}>
          {progress}
        </motion.span>
        <span className="text-2xl text-coral">%</span>
      </div>

      {/* Bar */}
      <div className="mb-6 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-coral to-orange-400"
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        />
      </div>

      {/* Current step label */}
      <AnimatePresence mode="wait">
        <motion.p
          key={stepIndex}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.3 }}
          className="mb-8 text-sm font-medium text-slate-600"
        >
          {currentStep?.label}
        </motion.p>
      </AnimatePresence>

      {/* Steps list */}
      <div className="w-full space-y-2 text-left">
        {STEPS.map((step, i) => {
          const done = i < stepIndex;
          const active = i === stepIndex;
          return (
            <div
              key={step.label}
              className={`flex items-center gap-3 rounded-xl px-4 py-2.5 transition-all duration-300 ${
                active ? "bg-coral/8 ring-1 ring-coral/20" : done ? "opacity-60" : "opacity-30"
              }`}
            >
              <div className="flex-shrink-0">
                {done ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                ) : active ? (
                  <motion.div
                    className="h-4 w-4 rounded-full border-2 border-coral border-t-transparent"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
                  />
                ) : (
                  <div className="h-4 w-4 rounded-full border-2 border-slate-300" />
                )}
              </div>
              <span className={`text-xs font-medium ${active ? "text-slate-800" : "text-slate-500"}`}>
                {step.label}
              </span>
              <span className="ml-auto text-[10px] font-semibold text-slate-400">{step.pct}%</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
