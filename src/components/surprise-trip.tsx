"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Sparkles,
  MapPin,
  Wallet,
  Users,
  Calendar,
  Loader2,
  ArrowRight,
  Globe,
  Compass,
  Image as ImageIcon,
} from "lucide-react";
import type { DiscoveredDestination, SurpriseTripInput } from "@/types/trip";

interface SurpriseTripProps {
  onSelectDestination: (destination: string) => void;
  onBack: () => void;
}

export function SurpriseTripFlow({ onSelectDestination, onBack }: SurpriseTripProps) {
  const [step, setStep] = useState<"input" | "discovering" | "results">("input");
  const [input, setInput] = useState<SurpriseTripInput>({
    budget: 3000,
    currency: "USD",
    travelers: 2,
    adults: 2,
    kids: 0,
    days: 5,
    origin: "New York",
  });
  const [destinations, setDestinations] = useState<DiscoveredDestination[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleDiscover = async () => {
    if (input.budget <= 0) {
      setError("El presupuesto debe ser mayor a 0.");
      return;
    }
    setError(null);
    setStep("discovering");

    try {
      const res = await fetch("/api/discover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Error descubriendo destinos");
      }

      setDestinations(data.destinations || []);
      setStep("results");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error descubriendo destinos");
      setStep("input");
    }
  };

  const handleSelectDestination = (destination: DiscoveredDestination) => {
    onSelectDestination(destination.name);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 pt-20 pb-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10 text-center"
        >
          <button
            onClick={onBack}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 transition-all hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver
          </button>
          <h1 className="section-title mb-3">
            Descubre tu <span className="gradient-text">viaje sorpresa</span>
          </h1>
          <p className="section-copy mx-auto">
            Cuéntanos tu presupuesto y dejaremos que la IA descubra destinos perfectos para ti.
          </p>
        </motion.div>

        <AnimatePresence mode="wait">

          {/* INPUT STEP */}
          {step === "input" && (
            <motion.div
              key="input"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="mx-auto max-w-2xl"
            >
              <div className="glass-panel space-y-6 p-8 md:p-10">
                {error && (
                  <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-800">
                    {error}
                  </div>
                )}

                {/* Presupuesto */}
                <div>
                  <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <Wallet className="h-4 w-4" /> Presupuesto total disponible
                  </label>
                  <div className="flex gap-3">
                    <input
                      type="number"
                      min={100}
                      value={input.budget}
                      onChange={(e) => setInput({ ...input, budget: Number(e.target.value) })}
                      className="form-input flex-1 text-lg font-medium"
                      placeholder="3000"
                    />
                    <select
                      value={input.currency}
                      onChange={(e) => setInput({ ...input, currency: e.target.value })}
                      className="form-input w-24"
                    >
                      <option>USD</option>
                      <option>EUR</option>
                      <option>GBP</option>
                      <option>MXN</option>
                      <option>ARS</option>
                      <option>BRL</option>
                    </select>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    Incluye vuelos, alojamiento, comida y actividades
                  </p>
                </div>

                {/* Viajeros */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                      <Users className="h-4 w-4" /> Número de personas
                    </label>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => setInput({ ...input, travelers: Math.max(1, input.travelers - 1) })}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-100"
                      >
                        −
                      </button>
                      <span className="w-8 text-center text-lg font-bold text-slate-900">{input.travelers}</span>
                      <button
                        onClick={() => setInput({ ...input, travelers: Math.min(20, input.travelers + 1) })}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-100"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                      <Calendar className="h-4 w-4" /> Duración del viaje
                    </label>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => setInput({ ...input, days: Math.max(1, input.days - 1) })}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-100"
                      >
                        −
                      </button>
                      <span className="w-8 text-center text-lg font-bold text-slate-900">{input.days}</span>
                      <button
                        onClick={() => setInput({ ...input, days: Math.min(30, input.days + 1) })}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-100"
                      >
                        +
                      </button>
                      <span className="text-xs text-slate-500">días</span>
                    </div>
                  </div>
                </div>

                {/* Ciudad de salida */}
                <div>
                  <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <MapPin className="h-4 w-4" /> Ciudad de salida
                  </label>
                  <input
                    type="text"
                    value={input.origin}
                    onChange={(e) => setInput({ ...input, origin: e.target.value })}
                    placeholder="Nueva York"
                    className="form-input"
                  />
                </div>

                {/* Budget per person info */}
                <div className="rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4">
                  <p className="mb-2 text-xs font-semibold text-slate-500">Presupuesto por persona</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {new Intl.NumberFormat("es-ES", { style: "currency", currency: input.currency, maximumFractionDigits: 0 }).format(
                      input.budget / input.travelers
                    )}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    para {input.days} días
                  </p>
                </div>

                {/* CTA */}
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => setStep("input")}
                    className="flex-1 btn-ghost"
                  >
                    <ArrowLeft className="h-4 w-4" /> Atras
                  </button>
                  <button
                    onClick={handleDiscover}
                    className="flex-1 btn-primary"
                  >
                    <Sparkles className="h-4 w-4" /> Descubrir destinos
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* DISCOVERING STEP */}
          {step === "discovering" && (
            <motion.div
              key="discovering"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
              className="mx-auto flex max-w-md flex-col items-center justify-center py-20"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="mb-6"
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-coral to-orange-400 text-white shadow-xl">
                  <Compass className="h-8 w-8" />
                </div>
              </motion.div>
              <h2 className="text-2xl font-bold text-slate-900 text-center">
                La IA está buscando tus destinos perfectos...
              </h2>
              <p className="mt-3 text-sm text-slate-500 text-center">
                Analizando presupuesto, vuelos,  hoteles y experiencias locales.
              </p>
              <div className="mt-8 flex items-center gap-2">
                <motion.div animate={{ scale: [0.8, 1.1, 0.8] }} transition={{ duration: 1, repeat: Infinity }} className="h-2 w-2 rounded-full bg-coral" />
                <motion.div animate={{ scale: [0.8, 1.1, 0.8] }} transition={{ duration: 1, repeat: Infinity, delay: 0.2 }} className="h-2 w-2 rounded-full bg-coral" />
                <motion.div animate={{ scale: [0.8, 1.1, 0.8] }} transition={{ duration: 1, repeat: Infinity, delay: 0.4 }} className="h-2 w-2 rounded-full bg-coral" />
              </div>
            </motion.div>
          )}

          {/* RESULTS STEP */}
          {step === "results" && (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mb-8 rounded-[28px] bg-gradient-to-r from-coral/10 to-orange-400/10 border border-coral/20 p-6 md:p-8 text-center"
              >
                <h2 className="text-3xl font-bold text-slate-900">
                  ¡Encontramos {destinations.length} destinos para ti!
                </h2>
                <p className="mt-2 text-slate-600">
                  Con tu presupuesto de {new Intl.NumberFormat("es-ES", { style: "currency", currency: input.currency, maximumFractionDigits: 0 }).format(input.budget)}, estos destinos encajan perfectamente
                </p>
              </motion.div>

              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {destinations.map((dest, idx) => (
                  <motion.button
                    key={dest.name}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.08 }}
                    onClick={() => handleSelectDestination(dest)}
                    className="group relative h-80 overflow-hidden rounded-[28px] shadow-card transition-all duration-300 hover:shadow-card-hover"
                  >
                    {/* Background image placeholder */}
                    <div className="absolute inset-0 bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center">
                      <ImageIcon className="h-16 w-16 text-slate-400" />
                    </div>

                    {/* Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent transition-opacity duration-300 group-hover:from-black/90" />

                    {/* Badge */}
                    <div className="absolute top-4 right-4 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 px-3 py-1 text-xs font-semibold text-white">
                      {dest.vibeTag}
                    </div>

                    {/* Content */}
                    <div className="absolute inset-0 flex flex-col justify-end p-6">
                      <h3 className="text-2xl font-bold text-white">{dest.name}</h3>
                      <p className="text-sm text-white/70">{dest.country}</p>

                      <div className="mt-4 space-y-2 pb-2">
                        <div className="flex items-center gap-2 text-sm text-white">
                          <Wallet className="h-4 w-4" />
                          <span>{dest.estimatedCostFormatted}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-white">
                          <Calendar className="h-4 w-4" />
                          <span>{dest.recommendedDays} días</span>
                        </div>
                        <p className="text-[13px] text-white/80 leading-snug">{dest.shortDescription}</p>
                      </div>

                      <div className="mt-4 flex items-center justify-between opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                        <span className="text-sm font-semibold text-white">Explorar</span>
                        <ArrowRight className="h-4 w-4 text-white" />
                      </div>
                    </div>
                  </motion.button>
                ))}
              </div>

              <div className="mt-10 text-center">
                <button
                  onClick={() => setStep("input")}
                  className="btn-ghost"
                >
                  <ArrowLeft className="h-4 w-4" /> Ajustar búsqueda
                </button>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}
