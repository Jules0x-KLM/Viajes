"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MapPin,
  Calendar,
  Wallet,
  Users,
  Heart,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Baby,
  Loader2,
  Plus,
  X,
  Plane,
  BedDouble,
} from "lucide-react";
import { interestOptions, foodOptions, starterTraveler, currencies } from "@/lib/constants";
import type { TripRequest, TravelerProfile, TravelStyle, TripPace } from "@/types/trip";

interface Props {
  initialData: TripRequest;
  onGenerate: (data: TripRequest) => void;
  onBack: () => void;
}

const steps = [
  { id: 0, label: "Destino", icon: MapPin },
  { id: 1, label: "Detalles", icon: Calendar },
  { id: 2, label: "Viajeros", icon: Users },
  { id: 3, label: "Intereses", icon: Heart },
  { id: 4, label: "Confirmar", icon: Sparkles },
];

const travelStyles: { id: TravelStyle; label: string }[] = [
  { id: "solo", label: "Solo" },
  { id: "pareja", label: "En pareja" },
  { id: "amigos", label: "Con amigos" },
  { id: "familia", label: "En familia" },
];

const paceOptions: { id: TripPace; label: string; desc: string }[] = [
  { id: "relajado", label: "Relajado", desc: "2-3 actividades, mucho descanso" },
  { id: "equilibrado", label: "Equilibrado", desc: "3-4 actividades, balance ideal" },
  { id: "intenso", label: "Intenso", desc: "5+ actividades, maximo provecho" },
];

const accomOptions: { id: "económico" | "confort" | "premium"; label: string }[] = [
  { id: "económico", label: "Economico" },
  { id: "confort", label: "Confort" },
  { id: "premium", label: "Premium" },
];

const months = [
  "enero","febrero","marzo","abril","mayo","junio",
  "julio","agosto","septiembre","octubre","noviembre","diciembre",
];

export function TripWizard({ initialData, onGenerate, onBack }: Props) {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<TripRequest>(initialData);
  const [submitting, setSubmitting] = useState(false);

  const update = (partial: Partial<TripRequest>) => setData((prev) => ({ ...prev, ...partial }));

  const setTravelerCount = (nextCount: number) => {
    const clampedCount = Math.min(20, Math.max(1, nextCount));

    const profiles = Array.from({ length: clampedCount }, (_, index) => {
      const existing = data.travelerProfiles[index];
      const fallback = starterTraveler(index + 1);

      if (!existing) {
        return fallback;
      }

      return {
        ...existing,
        id: `traveler-${index + 1}`,
        name: existing.name.trim().length > 0 ? existing.name : fallback.name,
      };
    });

    update({
      travelers: clampedCount,
      travelerProfiles: profiles,
    });
  };

  const canNext = () => {
    if (step === 0) return data.destination.trim().length >= 2;
    if (step === 1) return data.days >= 1 && data.budget > 0;
    return true;
  };

  const next = () => { if (canNext() && step < steps.length - 1) setStep(step + 1); };
  const prev = () => { if (step > 0) setStep(step - 1); };

  const submit = () => {
    setSubmitting(true);
    onGenerate(data);
  };

  const toggleInterest = (interest: string) => {
    const list = data.activityPreferences.includes(interest)
      ? data.activityPreferences.filter((i) => i !== interest)
      : [...data.activityPreferences, interest];
    update({ activityPreferences: list });
  };

  const addProfile = () => {
    const nextProfiles = [...data.travelerProfiles, starterTraveler(data.travelerProfiles.length + 1)];
    update({
      travelerProfiles: nextProfiles,
      travelers: Math.max(data.travelers, nextProfiles.length),
    });
  };

  const removeProfile = (id: string) => {
    const nextProfiles = data.travelerProfiles.filter((p) => p.id !== id);
    update({
      travelerProfiles: nextProfiles,
      travelers: Math.max(1, nextProfiles.length),
    });
  };

  const updateProfile = (id: string, partial: Partial<TravelerProfile>) => {
    update({
      travelerProfiles: data.travelerProfiles.map((p) =>
        p.id === id ? { ...p, ...partial } : p
      ),
    });
  };

  const toggleProfileInterest = (profileId: string, interest: string) => {
    const profile = data.travelerProfiles.find((p) => p.id === profileId);
    if (!profile) return;
    const list = profile.interests.includes(interest)
      ? profile.interests.filter((i) => i !== interest)
      : [...profile.interests, interest];
    updateProfile(profileId, { interests: list });
  };

  return (
    <div className="mx-auto max-w-3xl px-4 pb-20 sm:px-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 mt-4 text-center"
      >
        <h1 className="section-title mb-2">
          Diseña tu <span className="gradient-text">viaje ideal</span>
        </h1>
        <p className="section-copy mx-auto">
          Cuéntanos qué sueñas y nuestra IA creará el plan perfecto.
        </p>
      </motion.div>

      {/* Progress bar */}
      <div className="mb-8">
        <div className="mb-4 flex items-center justify-between">
          {steps.map((s, i) => (
            <button
              key={s.id}
              onClick={() => i <= step && setStep(i)}
              className={`flex items-center gap-1.5 text-xs font-medium transition-all duration-300 ${
                i <= step ? "text-coral scale-105" : "text-slate-400"
              } ${i <= step ? "cursor-pointer" : "cursor-default"}`}
            >
              <div className={`flex h-8 w-8 items-center justify-center rounded-full transition-all duration-300 ${
                i < step ? "bg-coral text-white shadow-md" :
                i === step ? "bg-gradient-to-br from-coral to-orange-400 text-white shadow-md scale-110" :
                "bg-slate-100 text-slate-400"
              }`}>
                <s.icon className="h-3.5 w-3.5" />
              </div>
              <span className="hidden sm:inline">{s.label}</span>
            </button>
          ))}
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-coral to-orange-400"
            animate={{ width: `${((step + 1) / steps.length) * 100}%` }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          />
        </div>
      </div>

      {/* Step content - glass panel wrapper */}
      <div className="glass-panel overflow-hidden rounded-3xl p-6 sm:p-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
          >
          {step === 0 && <StepDestination data={data} update={update} />}
          {step === 1 && <StepDetails data={data} update={update} />}
          {step === 2 && (
            <StepTravelers
              data={data}
              update={update}
              setTravelerCount={setTravelerCount}
              addProfile={addProfile}
              removeProfile={removeProfile}
              updateProfile={updateProfile}
              toggleProfileInterest={toggleProfileInterest}
            />
          )}
          {step === 3 && <StepInterests data={data} toggleInterest={toggleInterest} update={update} />}
          {step === 4 && <StepConfirm data={data} />}
        </motion.div>
      </AnimatePresence>

      {/* Navigation inside glass panel */}
      <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-6">
        <button
          onClick={step === 0 ? onBack : prev}
          className="flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-medium text-slate-600 transition-all duration-200 hover:bg-slate-50 active:scale-95"
        >
          <ChevronLeft className="h-4 w-4" />
          {step === 0 ? "Inicio" : "Atrás"}
        </button>

        {step < steps.length - 1 ? (
          <button
            onClick={next}
            disabled={!canNext()}
            className="group flex items-center gap-1.5 rounded-full bg-gradient-to-r from-coral to-orange-400 px-6 py-2.5 text-sm font-semibold text-white shadow-md transition-all duration-200 hover:shadow-lg hover:scale-105 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            Siguiente
            <ChevronRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </button>
        ) : (
          <button
            onClick={submit}
            disabled={submitting}
            className="group flex items-center gap-2 rounded-full bg-gradient-to-r from-coral to-orange-400 px-7 py-3 text-sm font-semibold text-white shadow-lg transition-all duration-200 hover:shadow-xl hover:scale-105 active:scale-95 disabled:opacity-60 disabled:hover:scale-100"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Generando...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" /> Generar itinerario con IA
              </>
            )}
          </button>
        )}
      </div>
      </div>
    </div>
  );
}

/* ─── Step Components ─── */

function StepDestination({ data, update }: { data: TripRequest; update: (p: Partial<TripRequest>) => void }) {
  const suggestions = [
    "Paris", "Tokyo", "New York", "Barcelona", "Roma", "Bali",
    "Londres", "Buenos Aires", "Bangkok", "Estambul", "Ciudad de Mexico",
    "Praga", "Seul", "Marruecos", "Lisboa", "Amsterdam", "Singapur",
    "Cairo", "Dubai", "Nairobi", "Lima", "Viena", "Budapest",
  ];
  return (
    <div>
      <h2 className="mb-1 text-xl font-semibold text-slate-900 sm:text-2xl">A donde quieres ir?</h2>
      <p className="mb-6 text-sm text-slate-500">Escribe tu destino o elige entre destinos de todo el mundo.</p>
      <div className="relative mb-6">
        <MapPin className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={data.destination}
          onChange={(e) => update({ destination: e.target.value })}
          placeholder="Ej: Tokyo, Lisboa, Cartagena, Nairobi..."
          className="form-input py-4 pl-12 text-lg font-medium"
        />
      </div>
      <div className="flex flex-wrap gap-2">
        {suggestions.map((s) => (
          <button
            key={s}
            onClick={() => update({ destination: s })}
            className={`chip ${data.destination === s ? "chip-active" : ""}`}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}

function StepDetails({ data, update }: { data: TripRequest; update: (p: Partial<TripRequest>) => void }) {
  return (
    <div>
      <h2 className="mb-1 text-xl font-semibold text-slate-900 sm:text-2xl">Detalles del viaje</h2>
      <p className="mb-6 text-sm text-slate-500">Fecha, presupuesto y ritmo para personalizar tu itinerario.</p>
      <div className="space-y-6">

        {/* Departure / Return dates */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">Fecha de salida</label>
            <div className="relative">
              <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="date"
                value={data.departureDate ?? ""}
                onChange={(e) => {
                  update({ departureDate: e.target.value });
                }}
                className="form-input pl-10"
              />
            </div>
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">Fecha de regreso</label>
            <div className="relative">
              <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="date"
                value={data.returnDate ?? ""}
                onChange={(e) => {
                  const ret = e.target.value;
                  update({ returnDate: ret });
                  if (data.departureDate && ret > data.departureDate) {
                    const dep = new Date(data.departureDate);
                    const retD = new Date(ret);
                    const diff = Math.round((retD.getTime() - dep.getTime()) / 86400000);
                    if (diff > 0) update({ days: diff });
                  }
                }}
                className="form-input pl-10"
              />
            </div>
          </div>
        </div>

        {/* Days */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Dias de viaje
            {data.departureDate && data.returnDate && (
              <span className="ml-2 text-xs font-normal text-slate-400">(calculado automaticamente)</span>
            )}
          </label>
          <div className="flex items-center gap-4">
            <button
              onClick={() => update({ days: Math.max(1, data.days - 1) })}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition-all hover:bg-slate-50 active:scale-90"
            >
              -
            </button>
            <span className="w-10 text-center text-2xl font-bold text-coral">{data.days}</span>
            <button
              onClick={() => update({ days: Math.min(30, data.days + 1) })}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition-all hover:bg-slate-50 active:scale-90"
            >
              +
            </button>
          </div>
        </div>

        {/* Budget + currency */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">Presupuesto total</label>
          <div className="flex gap-3">
            <input
              type="number"
              min={0}
              value={data.budget}
              onChange={(e) => {
                const val = Number(e.target.value);
                update({ budget: Number.isFinite(val) && val >= 0 ? val : 0 });
              }}
              className="form-input flex-1 text-lg font-medium"
              placeholder="3500"
            />
            <select
              value={data.currency}
              onChange={(e) => update({ currency: e.target.value })}
              className="form-input w-36 cursor-pointer"
            >
              {currencies.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} {c.symbol}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Adults / Kids / Rooms */}
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-slate-700">
              <Users className="h-3.5 w-3.5" /> Adultos
            </label>
            <div className="flex items-center gap-2">
              <button
                onClick={() => update({ adults: Math.max(1, (data.adults ?? data.travelers) - 1), travelers: Math.max(1, (data.adults ?? data.travelers) - 1 + (data.kids ?? 0)) })}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-sm text-slate-600 hover:bg-slate-50 active:scale-90"
              >
                -
              </button>
              <span className="w-6 text-center font-bold text-slate-900">{data.adults ?? data.travelers}</span>
              <button
                onClick={() => update({ adults: (data.adults ?? data.travelers) + 1, travelers: (data.adults ?? data.travelers) + 1 + (data.kids ?? 0) })}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-sm text-slate-600 hover:bg-slate-50 active:scale-90"
              >
                +
              </button>
            </div>
          </div>
          <div>
            <label className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-slate-700">
              <Baby className="h-3.5 w-3.5" /> Ninos
            </label>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  const k = Math.max(0, (data.kids ?? 0) - 1);
                  update({ kids: k, hasKids: k > 0, travelers: (data.adults ?? data.travelers) + k });
                }}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-sm text-slate-600 hover:bg-slate-50 active:scale-90"
              >
                -
              </button>
              <span className="w-6 text-center font-bold text-slate-900">{data.kids ?? 0}</span>
              <button
                onClick={() => {
                  const k = (data.kids ?? 0) + 1;
                  update({ kids: k, hasKids: true, travelers: (data.adults ?? data.travelers) + k });
                }}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-sm text-slate-600 hover:bg-slate-50 active:scale-90"
              >
                +
              </button>
            </div>
          </div>
          <div>
            <label className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-slate-700">
              <BedDouble className="h-3.5 w-3.5" /> Habitaciones
            </label>
            <div className="flex items-center gap-2">
              <button
                onClick={() => update({ rooms: Math.max(1, (data.rooms ?? 1) - 1) })}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-sm text-slate-600 hover:bg-slate-50 active:scale-90"
              >
                -
              </button>
              <span className="w-6 text-center font-bold text-slate-900">{data.rooms ?? 1}</span>
              <button
                onClick={() => update({ rooms: (data.rooms ?? 1) + 1 })}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-sm text-slate-600 hover:bg-slate-50 active:scale-90"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Month */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">Mes de viaje</label>
          <div className="flex flex-wrap gap-2">
            {months.map((m) => (
              <button
                key={m}
                onClick={() => update({ travelMonth: m })}
                className={`chip text-[11px] capitalize ${data.travelMonth === m ? "chip-active" : ""}`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* Pace */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">Ritmo del viaje</label>
          <div className="grid grid-cols-3 gap-3">
            {paceOptions.map((p) => (
              <button
                key={p.id}
                onClick={() => update({ pace: p.id })}
                className={`rounded-2xl border p-3 text-center transition-all duration-200 ${
                  data.pace === p.id
                    ? "border-coral/40 bg-coral/5 shadow-sm scale-[1.02]"
                    : "border-slate-200/60 bg-white/60 hover:bg-white/80 hover:border-slate-300/60"
                }`}
              >
                <div className="mt-1 text-sm font-semibold text-slate-900">{p.label}</div>
                <div className="text-[11px] text-slate-500">{p.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Accommodation */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">Estilo de alojamiento</label>
          <div className="grid grid-cols-3 gap-3">
            {accomOptions.map((a) => (
              <button
                key={a.id}
                onClick={() => update({ accommodationStyle: a.id })}
                className={`rounded-2xl border p-3 text-center transition-all duration-200 ${
                  data.accommodationStyle === a.id
                    ? "border-sea/40 bg-sea/5 shadow-sm scale-[1.02]"
                    : "border-slate-200/60 bg-white/60 hover:bg-white/80 hover:border-slate-300/60"
                }`}
              >
                <div className="mt-1 text-sm font-semibold text-slate-900">{a.label}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Include flights */}
        <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-slate-200/60 bg-white/60 px-4 py-3 transition-all duration-200 hover:bg-white/80">
          <div className="relative flex">
            <input
              type="checkbox"
              checked={data.includeFlights}
              onChange={(e) => update({ includeFlights: e.target.checked })}
              className="peer sr-only"
            />
            <div className="h-5 w-9 rounded-full bg-slate-200 transition-colors peer-checked:bg-coral" />
            <div className="absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow transition-all peer-checked:left-4" />
          </div>
          <Plane className="h-4 w-4 text-slate-500" />
          <span className="text-sm font-medium text-slate-700">Incluir vuelos en el presupuesto</span>
        </label>
      </div>
    </div>
  );
}

function StepTravelers({
  data,
  update,
  setTravelerCount,
  addProfile,
  removeProfile,
  updateProfile,
  toggleProfileInterest,
}: {
  data: TripRequest;
  update: (partial: Partial<TripRequest>) => void;
  setTravelerCount: (nextCount: number) => void;
  addProfile: () => void;
  removeProfile: (id: string) => void;
  updateProfile: (id: string, p: Partial<TravelerProfile>) => void;
  toggleProfileInterest: (pid: string, interest: string) => void;
}) {
  return (
    <div>
      <h2 className="section-title mb-2">¿Quiénes viajan?</h2>
      <p className="section-copy mb-6">Personaliza los perfiles para que la IA cree un plan para todos.</p>

      {/* Travel style */}
      <div className="mb-6">
        <label className="mb-2 block text-sm font-semibold text-slate-700">Tipo de viaje</label>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {travelStyles.map((ts) => (
            <button
              key={ts.id}
              onClick={() => update({ travelStyle: ts.id })}
              className={`rounded-xl border p-3 text-center text-sm font-semibold transition-all ${
                data.travelStyle === ts.id ? "border-coral bg-coral/5 shadow-sm text-coral" : "border-slate-200 text-slate-700 hover:border-coral/40"
              }`}
            >
              {ts.label}
            </button>
          ))}
        </div>
      </div>

      {/* Number of travelers */}
      <div className="mb-6">
        <label className="mb-2 block text-sm font-semibold text-slate-700">Numero de viajeros</label>
        <div className="flex items-center gap-4">
          <button onClick={() => setTravelerCount(data.travelers - 1)} className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50">-</button>
          <span className="text-2xl font-bold text-slate-900">{data.travelers}</span>
          <button onClick={() => setTravelerCount(data.travelers + 1)} className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50">+</button>
        </div>
      </div>

      {/* Has kids */}
      <label className="mb-6 flex cursor-pointer items-center gap-3">
        <input
          type="checkbox"
          checked={data.hasKids}
          onChange={(e) => update({ hasKids: e.target.checked })}
          className="h-5 w-5 rounded border-slate-300 text-coral accent-coral"
        />
        <Baby className="h-4 w-4 text-slate-500" />
        <span className="text-sm font-medium text-slate-700">Viajamos con ninos</span>
      </label>

      {/* Traveler profiles */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <label className="text-sm font-semibold text-slate-700">Perfiles de viajeros</label>
          <button onClick={addProfile} className="flex items-center gap-1 text-xs font-medium text-coral hover:underline">
            <Plus className="h-3.5 w-3.5" /> Añadir perfil
          </button>
        </div>

        {data.travelerProfiles.map((profile) => (
          <div key={profile.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <input
                type="text"
                value={profile.name}
                onChange={(e) => updateProfile(profile.id, { name: e.target.value })}
                className="text-sm font-semibold text-slate-900 outline-none border-b border-transparent focus:border-coral"
                placeholder="Nombre"
              />
              {data.travelerProfiles.length > 1 && (
                <button onClick={() => removeProfile(profile.id)} className="text-slate-400 hover:text-red-500">
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <p className="mb-2 text-xs text-slate-500">Intereses:</p>
            <div className="flex flex-wrap gap-1.5">
              {interestOptions.map((interest) => (
                <button
                  key={interest}
                  onClick={() => toggleProfileInterest(profile.id, interest)}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-all ${
                    profile.interests.includes(interest)
                      ? "border-coral bg-coral/10 text-coral"
                      : "border-slate-200 text-slate-500 hover:border-coral/40"
                  }`}
                >
                  {interest}
                </button>
              ))}
            </div>
            <p className="mb-2 mt-3 text-xs text-slate-500">Comida:</p>
            <div className="flex flex-wrap gap-1.5">
              {foodOptions.map((food) => (
                <button
                  key={food}
                  onClick={() => {
                    const list = profile.foodPreferences.includes(food)
                      ? profile.foodPreferences.filter((f) => f !== food)
                      : [...profile.foodPreferences, food];
                    updateProfile(profile.id, { foodPreferences: list });
                  }}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-all ${
                    profile.foodPreferences.includes(food)
                      ? "border-sea bg-sea/10 text-sea"
                      : "border-slate-200 text-slate-500 hover:border-sea/40"
                  }`}
                >
                  {food}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function StepInterests({ data, toggleInterest, update }: { data: TripRequest; toggleInterest: (i: string) => void; update: (p: Partial<TripRequest>) => void }) {
  return (
    <div>
      <h2 className="section-title mb-2">¿Qué te interesa?</h2>
      <p className="section-copy mb-6">Selecciona todo lo que te atraiga para personalizar las recomendaciones.</p>
      <div className="mb-6 flex flex-wrap gap-2">
        {interestOptions.map((interest) => (
          <button
            key={interest}
            onClick={() => toggleInterest(interest)}
            className={`rounded-full border px-4 py-2 text-sm font-medium transition-all ${
              data.activityPreferences.includes(interest)
                ? "border-coral bg-coral/10 text-coral shadow-sm"
                : "border-slate-200 text-slate-600 hover:border-coral/40 hover:text-coral"
            }`}
          >
            {interest}
          </button>
        ))}
      </div>

      {/* Special interests */}
      <div className="mb-4">
        <label className="mb-2 block text-sm font-semibold text-slate-700">Intereses especiales</label>
        <input
          type="text"
          value={data.specialInterests.join(", ")}
          onChange={(e) => update({ specialInterests: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })}
          placeholder="Ej: Jazz, rooftops, street art..."
          className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none focus:border-coral focus:ring-2 focus:ring-coral/20"
        />
      </div>

      {/* Notes */}
      <div>
        <label className="mb-2 block text-sm font-semibold text-slate-700">Notas adicionales</label>
        <textarea
          value={data.notes || ""}
          onChange={(e) => update({ notes: e.target.value })}
          rows={3}
          placeholder="Algo más que debamos saber..."
          className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none focus:border-coral focus:ring-2 focus:ring-coral/20"
        />
      </div>
    </div>
  );
}

function StepConfirm({ data }: { data: TripRequest }) {
  return (
    <div>
      <h2 className="section-title mb-2">Resumen del viaje</h2>
      <p className="section-copy mb-6">Revisa los detalles antes de generar tu itinerario con IA.</p>
      <div className="glass-panel space-y-4 rounded-2xl p-6">
        <Row label="Destino" value={data.destination} />
        <Row label="Duracion" value={`${data.days} dias`} />
        {data.departureDate && <Row label="Salida" value={data.departureDate} />}
        {data.returnDate && <Row label="Regreso" value={data.returnDate} />}
        <Row label="Presupuesto" value={`${data.budget.toLocaleString()} ${data.currency}`} />
        <Row label="Adultos" value={`${data.adults ?? data.travelers}`} />
        {(data.kids ?? 0) > 0 && <Row label="Ninos" value={`${data.kids}`} />}
        <Row label="Habitaciones" value={`${data.rooms ?? 1}`} />
        <Row label="Tipo de viaje" value={data.travelStyle} />
        <Row label="Ritmo" value={data.pace} />
        <Row label="Alojamiento" value={data.accommodationStyle} />
        <Row label="Mes" value={data.travelMonth} />
        <Row label="Vuelos incluidos" value={data.includeFlights ? "Si" : "No"} />
        <Row label="Intereses" value={data.activityPreferences.join(", ") || "—"} />
        {data.specialInterests.length > 0 && (
          <Row label="Intereses especiales" value={data.specialInterests.join(", ")} />
        )}
        {data.travelerProfiles.length > 0 && (
          <div>
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Perfiles</span>
            {data.travelerProfiles.map((p) => (
              <p key={p.id} className="mt-1 text-sm text-slate-700">
                <strong>{p.name}:</strong> {p.interests.join(", ") || "sin intereses"}
              </p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3 last:border-0 last:pb-0">
      <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</span>
      <span className="text-right text-sm font-medium capitalize text-slate-900">{value}</span>
    </div>
  );
}
