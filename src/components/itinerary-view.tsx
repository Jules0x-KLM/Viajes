"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  BedDouble,
  Bike,
  Bus,
  Car,
  ChevronDown,
  Coffee,
  Compass,
  Download,
  Footprints,
  Gem,
  Lightbulb,
  Map,
  Pencil,
  Plane,
  Route,
  Ship,
  Sparkles,
  Star,
  Train,
  UtensilsCrossed,
  Wallet,
  MapPin,
  Clock,
  CalendarDays,
  CheckCircle2,
  type LucideIcon,
} from "lucide-react";
import type { GeneratedTripPlan, TripRequest } from "@/types/trip";

interface ItineraryViewProps {
  plan?: GeneratedTripPlan;
  request: TripRequest;
  isLoading?: boolean;
  error?: string | null;
  onNewTrip: () => void;
  onEditTrip: () => void;
}

function formatCurrency(value: number, currency: string) {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

function budgetPercent(value: number, total: number) {
  return total > 0 ? Math.round((value / total) * 100) : 0;
}

const BUDGET_ITEMS: Array<{
  label: string;
  valueKey: keyof GeneratedTripPlan["budget"];
  icon: LucideIcon;
  color: string;
  bg: string;
}> = [
  { label: "Vuelos", valueKey: "flights", icon: Plane, color: "bg-sky-500", bg: "bg-sky-50 text-sky-700" },
  { label: "Alojamiento", valueKey: "accommodation", icon: BedDouble, color: "bg-violet-500", bg: "bg-violet-50 text-violet-700" },
  { label: "Comida", valueKey: "food", icon: UtensilsCrossed, color: "bg-amber-500", bg: "bg-amber-50 text-amber-700" },
  { label: "Transporte", valueKey: "transport", icon: Route, color: "bg-emerald-500", bg: "bg-emerald-50 text-emerald-700" },
  { label: "Actividades", valueKey: "activities", icon: Map, color: "bg-coral", bg: "bg-orange-50 text-orange-700" },
  { label: "Extras", valueKey: "extras", icon: Sparkles, color: "bg-pink-500", bg: "bg-pink-50 text-pink-700" },
];

const SEGMENT_ICONS: Record<string, LucideIcon> = {
  arrival: Plane,
  activity: Footprints,
  food: UtensilsCrossed,
  rest: Coffee,
  night: Gem,
  hotel: BedDouble,
  default: Compass,
};

const SEGMENT_COLORS: Record<string, string> = {
  arrival: "bg-sky-50 text-sky-700 border-sky-200",
  activity: "bg-emerald-50 text-emerald-700 border-emerald-200",
  food: "bg-amber-50 text-amber-700 border-amber-200",
  rest: "bg-slate-100 text-slate-600 border-slate-200",
  night: "bg-violet-50 text-violet-700 border-violet-200",
  hotel: "bg-indigo-50 text-indigo-700 border-indigo-200",
  default: "bg-slate-50 text-slate-600 border-slate-200",
};

const TRANSPORT_ICONS: Record<string, LucideIcon> = {
  walk: Footprints,
  taxi: Car,
  metro: Train,
  bus: Bus,
  bike: Bike,
  boat: Ship,
  plane: Plane,
  car: Car,
  train: Train,
};

function StarsRating({ rating }: { rating: number }) {
  return (
    <span className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`h-3.5 w-3.5 ${i < Math.round(rating) ? "fill-amber-400 text-amber-400" : "text-slate-200"}`}
        />
      ))}
      <span className="ml-1 text-xs font-semibold text-slate-700">{rating.toFixed(1)}</span>
    </span>
  );
}

function TransportBadge({ transport, minutes }: { transport?: string; minutes?: number }) {
  if (!transport) return null;
  const key = transport.toLowerCase().split(" ")[0];
  const Icon = TRANSPORT_ICONS[key] ?? Car;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
      <Icon className="h-3 w-3" />
      {transport}
      {minutes ? ` · ${minutes} min` : ""}
    </span>
  );
}

function SectionHeader({
  icon: Icon,
  iconBg,
  title,
  subtitle,
}: {
  icon: LucideIcon;
  iconBg: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="flex items-center gap-3 mb-6">
      <div className={`flex h-10 w-10 items-center justify-center rounded-2xl ${iconBg}`}>
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
        {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
      </div>
    </div>
  );
}

function EmptyState({
  error,
  onEditTrip,
  onNewTrip,
}: {
  error?: string | null;
  onEditTrip: () => void;
  onNewTrip: () => void;
}) {
  return (
    <section className="px-4 pb-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <div className="glass-panel p-10 text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100">
            <Compass className="h-7 w-7 text-slate-400" />
          </div>
          <h2 className="text-2xl font-semibold text-slate-900">No se pudo generar el itinerario</h2>
          <p className="mt-3 text-sm leading-7 text-slate-500">
            {error ?? "Verifica la configuración de la API y vuelve a intentarlo."}
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <button type="button" onClick={onEditTrip} className="btn-primary">
              <Pencil className="h-4 w-4" /> Revisar viaje
            </button>
            <button type="button" onClick={onNewTrip} className="btn-ghost">
              <ArrowLeft className="h-4 w-4" /> Volver al inicio
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ItineraryView({
  plan,
  request,
  isLoading = false,
  error,
  onNewTrip,
  onEditTrip,
}: ItineraryViewProps) {
  const [activeDay, setActiveDay] = useState<number | null>(1);
  const [activeTab, setActiveTab] = useState<"itinerary" | "hotels" | "restaurants" | "flights" | "budget">("itinerary");

  if (!plan || isLoading) {
    return <EmptyState error={error} onEditTrip={onEditTrip} onNewTrip={onNewTrip} />;
  }

  const budgetTotal =
    plan.budget.flights +
    plan.budget.accommodation +
    plan.budget.food +
    plan.budget.transport +
    plan.budget.activities +
    plan.budget.extras;

  function handlePrint() {
    window.print();
  }

  const tabs = [
    { id: "itinerary" as const, label: "Itinerario", icon: CalendarDays },
    { id: "flights" as const, label: "Vuelos", icon: Plane },
    { id: "hotels" as const, label: "Hoteles", icon: BedDouble },
    { id: "restaurants" as const, label: "Restaurantes", icon: UtensilsCrossed },
    { id: "budget" as const, label: "Presupuesto", icon: Wallet },
  ];

  return (
    <section className="px-4 pb-24 pt-2 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-6">

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-800"
          >
            <p className="font-semibold">Aviso: {error}</p>
            <p className="mt-1 text-amber-600">Se generó un plan de muestra. Revisa tu clave de API.</p>
          </motion.div>
        )}

        {/* Hero header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative overflow-hidden rounded-[32px] bg-slate-900 p-8 md:p-10 text-white"
        >
          <div className="absolute inset-0 opacity-20"
            style={{ backgroundImage: "radial-gradient(circle at 20% 50%, #ff7a5933, transparent 50%), radial-gradient(circle at 80% 20%, #0ea5e933, transparent 50%)" }}
          />
          <div className="relative z-10 flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
            <div className="flex-1">
              <div className="pill-coral mb-4 w-fit">
                <Sparkles className="h-3.5 w-3.5" /> itinerario ia generado
              </div>
              <h1 className="text-4xl font-bold tracking-tight md:text-5xl">{plan.destination}</h1>
              <p className="mt-3 max-w-xl text-sm leading-7 text-white/70">{plan.travelerSummary}</p>
              <div className="mt-5 flex flex-wrap gap-2 text-xs text-white/60">
                <span className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5">
                  <CalendarDays className="h-3.5 w-3.5" /> {request.days} días
                </span>
                <span className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5">
                  <Wallet className="h-3.5 w-3.5" /> {formatCurrency(request.budget, request.currency)}
                </span>
                <span className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5">
                  <MapPin className="h-3.5 w-3.5" /> {plan.destination}
                </span>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <button type="button" onClick={onNewTrip} className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-medium text-white backdrop-blur-sm transition-all hover:bg-white/20">
                  <ArrowLeft className="h-4 w-4" /> Inicio
                </button>
                <button type="button" onClick={onEditTrip} className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-medium text-white backdrop-blur-sm transition-all hover:bg-white/20">
                  <Pencil className="h-4 w-4" /> Ajustar
                </button>
                <button type="button" onClick={handlePrint} className="flex items-center gap-2 rounded-full bg-coral px-5 py-2.5 text-sm font-semibold text-white shadow-lg transition-all hover:bg-coral/90 hover:shadow-xl print:hidden">
                  <Download className="h-4 w-4" /> Descargar PDF
                </button>
              </div>
            </div>
            <div className="w-full rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm md:w-72 shrink-0">
              <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-white/50">Estrategia del viaje</p>
              <p className="text-sm leading-7 text-white/85">{plan.strategy}</p>
              {plan.seasonInsight && (
                <p className="mt-3 text-xs text-white/50 leading-relaxed">{plan.seasonInsight}</p>
              )}
            </div>
          </div>
        </motion.div>

        {/* Tab navigation */}
        <div className="overflow-x-auto">
          <div className="flex min-w-max gap-1 rounded-2xl border border-slate-200/60 bg-white/80 p-1.5 backdrop-blur-sm">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-200 ${
                  activeTab === tab.id
                    ? "bg-slate-900 text-white shadow-md"
                    : "text-slate-500 hover:text-slate-800 hover:bg-slate-100"
                }`}
              >
                <tab.icon className="h-4 w-4" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
          >
            {activeTab === "itinerary" && (
              <div className="space-y-4">
                {plan.itinerary.map((day, dayIdx) => {
                  const isOpen = activeDay === day.day;
                  return (
                    <motion.div
                      key={day.day}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: dayIdx * 0.05 }}
                      className="overflow-hidden rounded-[24px] border border-slate-200/60 bg-white shadow-sm"
                    >
                      <button
                        type="button"
                        onClick={() => setActiveDay(isOpen ? null : day.day)}
                        className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-slate-50/60"
                      >
                        <div className="flex items-center gap-4">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-coral to-orange-400 text-white shadow-md">
                            <span className="text-lg font-bold">{day.day}</span>
                          </div>
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-widest text-coral">Día {day.day}</p>
                            <p className="mt-0.5 text-base font-semibold text-slate-900">{day.title}</p>
                            <p className="text-xs text-slate-500">{day.mood}</p>
                          </div>
                        </div>
                        <ChevronDown className={`h-5 w-5 shrink-0 text-slate-400 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            key="content"
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3, ease: "easeInOut" }}
                            className="overflow-hidden"
                          >
                            <div className="border-t border-slate-100 px-6 pb-6 pt-4">
                              <p className="mb-5 text-sm leading-7 text-slate-600">{day.summary}</p>
                              <div className="relative space-y-0">
                                <div className="absolute left-[19px] top-6 bottom-6 w-px bg-slate-200" />
                                {day.segments.map((segment, sIdx) => {
                                  const type = segment.type ?? "default";
                                  const colorParts = (SEGMENT_COLORS[type] ?? SEGMENT_COLORS.default).split(" ");
                                  const Icon = SEGMENT_ICONS[type] ?? SEGMENT_ICONS.default;
                                  return (
                                    <div key={`${day.day}-${sIdx}`} className="relative flex gap-4 pb-5 last:pb-0">
                                      <div className={`relative z-10 mt-3.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-white shadow-sm ${colorParts[0]} ${colorParts[1]}`}>
                                        <Icon className="h-4 w-4" />
                                      </div>
                                      <div className="flex-1 rounded-[18px] bg-slate-50/80 p-4 border border-slate-100">
                                        <div className="flex items-start justify-between gap-3 flex-wrap">
                                          <div>
                                            <p className="text-xs font-bold text-coral">{segment.time}</p>
                                            <p className="mt-0.5 text-sm font-semibold text-slate-900">{segment.title}</p>
                                          </div>
                                          <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide shrink-0 ${SEGMENT_COLORS[type] ?? SEGMENT_COLORS.default}`}>
                                            <Icon className="h-2.5 w-2.5" /> {type}
                                          </span>
                                        </div>
                                        <p className="mt-2 text-sm leading-6 text-slate-600">{segment.description}</p>
                                        <div className="mt-3 flex flex-wrap items-center gap-2">
                                          <TransportBadge transport={segment.transport} minutes={segment.distanceMinutes} />
                                          {segment.estimatedCost && (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                                              <Wallet className="h-3 w-3" />
                                              {segment.estimatedCost}
                                            </span>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                              {day.alternativePlan && (
                                <div className="mt-5 rounded-[16px] border border-amber-200 bg-amber-50 p-4">
                                  <p className="flex items-center gap-2 text-xs font-semibold text-amber-800">
                                    <Lightbulb className="h-3.5 w-3.5" /> Plan alternativo
                                  </p>
                                  <p className="mt-1 text-xs text-amber-700 leading-relaxed">{day.alternativePlan}</p>
                                </div>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })}
                {plan.hiddenGems && plan.hiddenGems.length > 0 && (
                  <div className="rounded-[24px] border border-emerald-200/60 bg-emerald-50/50 p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100">
                        <Gem className="h-4 w-4 text-emerald-600" />
                      </div>
                      <h3 className="font-semibold text-slate-900">Joyas ocultas</h3>
                    </div>
                    <div className="space-y-2">
                      {plan.hiddenGems.map((gem, i) => (
                        <div key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                          {gem}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === "flights" && (
              <div className="glass-panel p-6 md:p-8">
                <SectionHeader icon={Plane} iconBg="bg-sky-100 text-sky-600" title="Opciones de vuelo" subtitle="Precios estimados — verificar disponibilidad real" />
                {plan.flightOptions && plan.flightOptions.length > 0 ? (
                  <div className="space-y-4">
                    {plan.flightOptions.map((flight, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.07 }}
                        className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 hover:border-sky-200 hover:shadow-sm transition-all"
                      >
                        <div className="flex items-center gap-4">
                          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sky-50">
                            <Plane className="h-5 w-5 text-sky-600" />
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900">{flight.airline}</p>
                            <p className="mt-0.5 text-xs text-slate-500">{flight.departure} → {flight.arrival} · {flight.duration}</p>
                            <div className="mt-1.5 flex gap-2">
                              <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${flight.stops === 0 ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                                {flight.stops === 0 ? "Directo" : `${flight.stops} escala${flight.stops > 1 ? "s" : ""}`}
                              </span>
                              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">{flight.cabin}</span>
                              {flight.baggageIncluded && (
                                <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-semibold text-violet-700">Equipaje incl.</span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-2xl font-bold text-slate-900">{flight.price}</p>
                          <p className="text-xs text-slate-400">estimado</p>
                        </div>
                      </motion.div>
                    ))}
                    <p className="text-xs text-slate-400 text-center mt-2">* Precios orientativos. Consulta aerolíneas para disponibilidad real.</p>
                  </div>
                ) : (
                  <p className="text-center text-sm text-slate-500 py-8">No se incluyeron vuelos en este plan.</p>
                )}
              </div>
            )}

            {activeTab === "hotels" && (
              <div className="glass-panel p-6 md:p-8">
                <SectionHeader icon={BedDouble} iconBg="bg-violet-100 text-violet-600" title="Alojamiento recomendado" subtitle="Opciones curadas por perfil y presupuesto" />
                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {plan.accommodations.map((hotel, idx) => (
                    <motion.div
                      key={hotel.name}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.07 }}
                      className="flex flex-col rounded-2xl border border-slate-200 bg-white overflow-hidden hover:shadow-card-hover transition-shadow duration-300"
                    >
                      <div className="h-2 w-full bg-gradient-to-r from-violet-500 to-purple-400" />
                      <div className="flex flex-col flex-1 p-5">
                        <div className="flex items-start justify-between gap-2 mb-3">
                          <div>
                            <p className="font-semibold text-slate-900 leading-tight">{hotel.name}</p>
                            <p className="mt-0.5 text-xs text-slate-500 flex items-center gap-1">
                              <MapPin className="h-3 w-3" /> {hotel.area} · {hotel.style}
                            </p>
                          </div>
                          {hotel.rating !== undefined && <StarsRating rating={hotel.rating} />}
                        </div>
                        <p className="text-sm leading-6 text-slate-600 flex-1">{hotel.reason}</p>
                        {hotel.services && hotel.services.length > 0 && (
                          <div className="mt-4 flex flex-wrap gap-1.5">
                            {hotel.services.slice(0, 4).map((s) => (
                              <span key={s} className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600">{s}</span>
                            ))}
                            {hotel.includesBreakfast && (
                              <span className="flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-medium text-amber-700">
                                <Coffee className="h-3 w-3" /> Desayuno incl.
                              </span>
                            )}
                          </div>
                        )}
                        <div className="mt-4 border-t border-slate-100 pt-4 grid grid-cols-2 gap-3">
                          <div>
                            <p className="text-[10px] uppercase tracking-wide text-slate-400">Por noche</p>
                            <p className="text-sm font-bold text-slate-900 mt-0.5">{hotel.nightlyEstimate}</p>
                          </div>
                          {hotel.totalEstimate && (
                            <div>
                              <p className="text-[10px] uppercase tracking-wide text-slate-400">Total estancia</p>
                              <p className="text-sm font-bold text-violet-700 mt-0.5">{hotel.totalEstimate}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "restaurants" && (
              <div className="glass-panel p-6 md:p-8">
                <SectionHeader icon={UtensilsCrossed} iconBg="bg-amber-100 text-amber-600" title="Restaurantes destacados" subtitle="Selección gastronómica curada del destino" />
                <div className="grid gap-5 md:grid-cols-2">
                  {plan.restaurants.map((restaurant, idx) => (
                    <motion.div
                      key={restaurant.name}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.06 }}
                      className="rounded-2xl border border-slate-200 bg-white overflow-hidden hover:shadow-card-hover transition-shadow duration-300"
                    >
                      <div className="h-2 bg-gradient-to-r from-amber-400 to-orange-400" />
                      <div className="p-5">
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div>
                            <p className="font-semibold text-slate-900">{restaurant.name}</p>
                            {restaurant.location && (
                              <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                                <MapPin className="h-3 w-3" /> {restaurant.location}
                              </p>
                            )}
                          </div>
                          <span className="shrink-0 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-1 text-xs font-semibold text-amber-700">{restaurant.priceLevel}</span>
                        </div>
                        <p className="text-xs text-slate-500 mb-2">{restaurant.cuisine} · {restaurant.vibe}</p>
                        <p className="text-sm leading-6 text-slate-600">{restaurant.reason}</p>
                        {restaurant.recommendedDish && (
                          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3">
                            <p className="text-[11px] font-bold uppercase tracking-wide text-amber-700 mb-1">Plato recomendado</p>
                            <p className="text-sm font-semibold text-amber-900">{restaurant.recommendedDish}</p>
                            {restaurant.dishPriceRange && (
                              <p className="mt-1 text-xs text-amber-600">{restaurant.dishPriceRange}</p>
                            )}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "budget" && (
              <div className="space-y-6">
                <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="rounded-[28px] bg-slate-900 p-8 text-white">
                  <p className="text-sm text-white/60 mb-1">Presupuesto total estimado</p>
                  <p className="text-5xl font-bold">{formatCurrency(budgetTotal, request.currency)}</p>
                  <p className="mt-2 text-sm text-white/50">Para {request.travelers} persona(s) · {request.days} días · {plan.destination}</p>
                  {plan.weatherTip && (
                    <p className="mt-4 text-xs text-white/40 leading-relaxed border-t border-white/10 pt-4">{plan.weatherTip}</p>
                  )}
                </motion.div>

                <div className="glass-panel p-6 md:p-8">
                  <SectionHeader icon={Wallet} iconBg="bg-emerald-100 text-emerald-600" title="Desglose por categoría" />
                  <div className="space-y-5">
                    {BUDGET_ITEMS.map(({ label, valueKey, icon: BudgetIcon, color, bg }) => {
                      const value = plan.budget[valueKey];
                      const pct = budgetPercent(value, budgetTotal);
                      return (
                        <div key={label}>
                          <div className="mb-2 flex items-center justify-between gap-3">
                            <span className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${bg}`}>
                              <BudgetIcon className="h-3.5 w-3.5" /> {label}
                            </span>
                            <span className="text-sm font-bold text-slate-900">
                              {formatCurrency(value, request.currency)}
                              <span className="ml-1.5 text-xs font-normal text-slate-400">{pct}%</span>
                            </span>
                          </div>
                          <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                            <motion.div
                              className={`h-full rounded-full ${color}`}
                              initial={{ width: 0 }}
                              whileInView={{ width: `${pct}%` }}
                              viewport={{ once: true }}
                              transition={{ duration: 0.9, ease: "easeOut", delay: 0.1 }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {plan.budgetOptions && plan.budgetOptions.length > 0 && (
                  <div className="glass-panel p-6 md:p-8">
                    <SectionHeader icon={Sparkles} iconBg="bg-violet-100 text-violet-600" title="Opciones de presupuesto" />
                    <div className="grid gap-4 md:grid-cols-3">
                      {plan.budgetOptions.map((opt, idx) => (
                        <motion.div
                          key={opt.label}
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.08 }}
                          className={`rounded-2xl border p-5 ${idx === 1 ? "border-coral/40 bg-coral/5 ring-1 ring-coral/20" : "border-slate-200 bg-white"}`}
                        >
                          {idx === 1 && <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-coral">Recomendado</p>}
                          <p className="text-sm font-semibold text-slate-900">{opt.label}</p>
                          <p className="mt-1 text-2xl font-bold text-slate-900">{formatCurrency(opt.total, request.currency)}</p>
                          <p className="mt-2 text-xs text-slate-500 leading-relaxed">{opt.insight}</p>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}

                {plan.savingsTips && plan.savingsTips.length > 0 && (
                  <div className="rounded-2xl border border-emerald-200/60 bg-emerald-50/50 p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <Lightbulb className="h-5 w-5 text-emerald-600" />
                      <h3 className="font-semibold text-slate-900">Consejos de ahorro</h3>
                    </div>
                    <ul className="space-y-2.5">
                      {plan.savingsTips.map((tip, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                          {tip}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {plan.routeSuggestions && plan.routeSuggestions.length > 0 && (
                  <div className="glass-panel p-6 md:p-8">
                    <SectionHeader icon={Route} iconBg="bg-sky-100 text-sky-600" title="Rutas y escapadas adicionales" />
                    <div className="space-y-4">
                      {plan.routeSuggestions.map((route, i) => (
                        <div key={i} className="rounded-2xl border border-slate-200 bg-white p-5">
                          <p className="font-semibold text-slate-900">{route.title}</p>
                          <p className="mt-1.5 text-sm leading-6 text-slate-600">{route.description}</p>
                          <div className="mt-3 flex flex-wrap gap-2 text-xs">
                            <span className="flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">
                              <Clock className="h-3 w-3" /> {route.transport}
                            </span>
                            <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-700">
                              <Wallet className="h-3 w-3" /> {route.approximateCost}
                            </span>
                          </div>
                          <p className="mt-3 text-xs text-slate-500 italic">{route.worthItBecause}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
