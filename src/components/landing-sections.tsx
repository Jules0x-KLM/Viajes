"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import type { Variants } from "framer-motion";
import { useMemo, useRef, useState } from "react";
import {
  MapPin,
  Sparkles,
  Brain,
  Wallet,
  Users,
  Globe,
  ChevronRight,
  Star,
  ArrowRight,
  Compass,
  SlidersHorizontal,
  Coins,
  Users2,
} from "lucide-react";
import Image from "next/image";
import { currencies } from "@/lib/constants";

/* ─── Shared animation variants ─── */
const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.5, ease: "easeOut" as const },
  }),
};

/* ─── Hero ─── */
interface HeroProps {
  onStartPlanning: (destination?: string) => void;
}

const heroDestinations = [
  "París", "Tokyo", "New York", "Barcelona", "Roma", "Bali",
];

export function LandingHero({ onStartPlanning }: HeroProps) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  return (
    <section ref={ref} className="relative min-h-[100vh] overflow-hidden">
      {/* Background image with parallax */}
      <motion.div className="absolute inset-0 z-0" style={{ y: imageY }}>
        <Image
          src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1920&q=80"
          alt="Destino paradisíaco"
          fill
          sizes="100vw"
          className="object-cover scale-110"
          priority
        />
        <div className="hero-gradient absolute inset-0" />
      </motion.div>

      <motion.div
        style={{ opacity: contentOpacity }}
        className="relative z-10 mx-auto flex min-h-[100vh] max-w-7xl flex-col justify-center px-4 sm:px-6"
      >
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="max-w-2xl"
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="pill mb-6"
          >
            <Sparkles className="h-3.5 w-3.5 text-coral" />
            Planificación con IA
          </motion.div>

          {/* Title */}
          <h1 className="mb-4 text-4xl font-bold leading-[1.1] tracking-tight text-slate-900 sm:text-5xl md:text-6xl lg:text-7xl">
            Tu próximo viaje,{" "}
            <span className="gradient-text">diseñado por IA</span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="mb-8 max-w-lg text-base leading-relaxed text-slate-600 sm:text-lg"
          >
            Itinerarios personalizados día por día, experiencias ocultas,
            presupuesto inteligente y recomendaciones que enamoran.
          </motion.p>

          {/* CTA buttons */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="mb-10 flex flex-col gap-3 sm:flex-row"
          >
            <button
              onClick={() => onStartPlanning()}
              className="group flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-coral to-orange-400 px-7 py-3.5 text-base font-semibold text-white shadow-lg transition-all duration-300 hover:shadow-xl hover:shadow-coral/20 hover:scale-105 active:scale-95"
            >
              Planificar mi viaje
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>
            <button
              onClick={() => {
                const random = heroDestinations[Math.floor(Math.random() * heroDestinations.length)];
                onStartPlanning(random);
              }}
              className="flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white/80 px-7 py-3.5 text-base font-semibold text-slate-700 shadow-sm backdrop-blur-sm transition-all duration-300 hover:bg-white hover:shadow-md hover:scale-105 active:scale-95"
            >
              <Compass className="h-4 w-4" />
              Viaje sorpresa
            </button>
          </motion.div>

          {/* Quick destinations */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="flex flex-wrap items-center gap-2"
          >
            <span className="text-xs font-medium text-slate-500">Popular:</span>
            {heroDestinations.map((dest, i) => (
              <motion.button
                key={dest}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.7 + i * 0.06 }}
                onClick={() => onStartPlanning(dest)}
                className="rounded-full bg-white/60 px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm backdrop-blur-sm transition-all duration-200 hover:bg-white hover:shadow-md hover:scale-105 active:scale-95"
              >
                {dest}
              </motion.button>
            ))}
          </motion.div>
        </motion.div>

        {/* Floating stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.6 }}
          className="absolute bottom-8 right-4 hidden lg:block sm:right-6"
        >
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            className="flex flex-col gap-3 rounded-2xl border border-white/70 bg-white/90 p-5 shadow-lg backdrop-blur-xl"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-coral/10">
                <Star className="h-5 w-5 text-coral" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">+2,500</p>
                <p className="text-xs text-slate-500">Destinos disponibles</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sea/10">
                <Sparkles className="h-5 w-5 text-sea" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">IA Premium</p>
                <p className="text-xs text-slate-500">Integración con ChatGPT API</p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
    </section>
  );
}

/* ─── Features ─── */
const features = [
  {
    icon: Brain,
    title: "IA que te entiende",
    description: "Analiza tu estilo, intereses y presupuesto para crear el viaje perfecto.",
    color: "from-violet-500 to-purple-600",
  },
  {
    icon: MapPin,
    title: "Lugares secretos",
    description: "Descubre experiencias ocultas, rincones locales y gemas poco conocidas.",
    color: "from-coral to-orange-500",
  },
  {
    icon: Wallet,
    title: "Presupuesto inteligente",
    description: "Desglose completo con opciones de ahorro, balance y premium.",
    color: "from-emerald-500 to-teal-600",
  },
  {
    icon: Users,
    title: "Viajes en grupo",
    description: "Combina perfiles de viajeros para satisfacer los gustos de todos.",
    color: "from-sea to-blue-600",
  },
  {
    icon: Globe,
    title: "Rutas cercanas",
    description: "Te sugiere escapadas adicionales si tienes tiempo extra.",
    color: "from-amber-500 to-orange-600",
  },
  {
    icon: Sparkles,
    title: "Experiencia emocional",
    description: "No solo lugares, sino momentos que te van a emocionar.",
    color: "from-pink-500 to-rose-600",
  },
];

export function FeaturesSection() {
  return (
    <section className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={fadeUp}
          custom={0}
          className="mb-14 text-center"
        >
          <div className="pill mx-auto mb-4">
            <Sparkles className="h-3.5 w-3.5 text-coral" />
            Funcionalidades
          </div>
          <h2 className="section-title mb-3">
            Todo lo que necesitas para el{" "}
            <span className="gradient-text">viaje perfecto</span>
          </h2>
          <p className="section-copy mx-auto">
            Nuestra IA combina logística, creatividad y conocimiento local para crear experiencias únicas.
          </p>
        </motion.div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feat, i) => (
            <motion.div
              key={feat.title}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-40px" }}
              variants={fadeUp}
              custom={i}
              whileHover={{ y: -6, transition: { duration: 0.25 } }}
              className="group cursor-default rounded-2xl border border-white/70 bg-white/80 p-6 shadow-card backdrop-blur-xl transition-shadow duration-300 hover:shadow-card-hover"
            >
              <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${feat.color} text-white shadow-md transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}>
                <feat.icon className="h-6 w-6" />
              </div>
              <h3 className="mb-2 text-lg font-semibold text-slate-900">{feat.title}</h3>
              <p className="text-sm leading-relaxed text-slate-500">{feat.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Destinations ─── */
const destinations = [
  { name: "Bangkok", country: "Tailandia", image: "https://images.unsplash.com/photo-1508009603885-50cf7c579365?w=600&q=80", tag: "Asequible", avgBudget: 650, idealFor: "Gastronomía" },
  { name: "Lisboa", country: "Portugal", image: "https://images.unsplash.com/photo-1513735492246-483525079686?w=600&q=80", tag: "Escapada", avgBudget: 920, idealFor: "Parejas" },
  { name: "Budapest", country: "Hungría", image: "https://images.unsplash.com/photo-1549877452-9c387954fbc2?w=600&q=80", tag: "Valor", avgBudget: 780, idealFor: "Cultura" },
  { name: "Ciudad de México", country: "México", image: "https://images.unsplash.com/photo-1585464231875-d9ef1f5ad396?w=600&q=80", tag: "Urbano", avgBudget: 860, idealFor: "Foodies" },
  { name: "Estambul", country: "Turquía", image: "https://images.unsplash.com/photo-1527838832700-5059252407fa?w=600&q=80", tag: "Historia", avgBudget: 890, idealFor: "Cultura" },
  { name: "Marrakech", country: "Marruecos", image: "https://images.unsplash.com/photo-1597212618440-806262de4f6b?w=600&q=80", tag: "Color", avgBudget: 840, idealFor: "Mercados" },
  { name: "Bali", country: "Indonesia", image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=600&q=80", tag: "Naturaleza", avgBudget: 980, idealFor: "Wellness" },
  { name: "Barcelona", country: "España", image: "https://images.unsplash.com/photo-1583422409516-2895a77efded?w=600&q=80", tag: "Vibrante", avgBudget: 1150, idealFor: "Diseño" },
  { name: "Tokio", country: "Japón", image: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=600&q=80", tag: "Premium", avgBudget: 1850, idealFor: "Innovación" },
  { name: "París", country: "Francia", image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=600&q=80", tag: "Clásico", avgBudget: 1650, idealFor: "Arte" },
  { name: "Nueva York", country: "EE.UU.", image: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=600&q=80", tag: "Icónico", avgBudget: 2100, idealFor: "Compras" },
  { name: "Roma", country: "Italia", image: "https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=600&q=80", tag: "Historia", avgBudget: 1280, idealFor: "Patrimonio" },
  { name: "Dubái", country: "Emiratos Árabes", image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=600&q=80", tag: "Lujo", avgBudget: 2300, idealFor: "Compras" },
  { name: "Cairo", country: "Egipto", image: "https://images.unsplash.com/photo-1572252009286-268acec5ca0a?w=600&q=80", tag: "Aventura", avgBudget: 930, idealFor: "Historia" },
  { name: "Lima", country: "Perú", image: "https://images.unsplash.com/photo-1531968455001-5c5272a41129?w=600&q=80", tag: "Sabores", avgBudget: 970, idealFor: "Gastronomía" },
  { name: "Nairobi", country: "Kenia", image: "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?w=600&q=80", tag: "Safari", avgBudget: 1450, idealFor: "Naturaleza" },
  { name: "Sídney", country: "Australia", image: "https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?w=600&q=80", tag: "Costa", avgBudget: 2350, idealFor: "Playa" },
  { name: "Seúl", country: "Corea del Sur", image: "https://images.unsplash.com/photo-1549693578-d683be217e58?w=600&q=80", tag: "Tendencia", avgBudget: 1490, idealFor: "Cultura" },
  { name: "Praga", country: "República Checa", image: "https://images.unsplash.com/photo-1519677100203-a0e668c92439?w=600&q=80", tag: "Romance", avgBudget: 890, idealFor: "Arquitectura" },
  { name: "Cape Town", country: "Sudáfrica", image: "https://images.unsplash.com/photo-1576485290814-1c72aa4bbb8e?w=600&q=80", tag: "Escénico", avgBudget: 1380, idealFor: "Ruta panorámica" },
  { name: "Reikiavik", country: "Islandia", image: "https://images.unsplash.com/photo-1504893524553-b855bce32c67?w=600&q=80", tag: "Naturaleza", avgBudget: 2480, idealFor: "Auroras" },
  { name: "Singapur", country: "Singapur", image: "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=600&q=80", tag: "Premium", avgBudget: 1980, idealFor: "Stopover" },
  { name: "Atenas", country: "Grecia", image: "https://images.unsplash.com/photo-1555993539-1732b0258235?w=600&q=80", tag: "Clásico", avgBudget: 1120, idealFor: "Historia" },
  { name: "Buenos Aires", country: "Argentina", image: "https://images.unsplash.com/photo-1612294037637-ec328d0e075e?w=600&q=80", tag: "Cultural", avgBudget: 910, idealFor: "Parejas" },
];

interface DestProps {
  onSelectDestination: (dest: string) => void;
}

export function DestinationsSection({ onSelectDestination }: DestProps) {
  const [budget, setBudget] = useState(1200);
  const [travelers, setTravelers] = useState(2);
  const [currency, setCurrency] = useState("EUR");

  const filteredDestinations = useMemo(() => {
    const budgetPerPerson = Math.max(250, Math.round(budget / Math.max(travelers, 1)));

    return destinations
      .filter((dest) => dest.avgBudget <= budgetPerPerson * 1.25)
      .sort((a, b) => Math.abs(a.avgBudget - budgetPerPerson) - Math.abs(b.avgBudget - budgetPerPerson))
      .slice(0, 8);
  }, [budget, travelers]);

  return (
    <section className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={fadeUp}
          custom={0}
          className="mb-14 text-center"
        >
          <div className="pill mx-auto mb-4">
            <Globe className="h-3.5 w-3.5 text-sea" />
            Destinos
          </div>
          <h2 className="section-title mb-3">
            Explora destinos{" "}
            <span className="gradient-text">increíbles</span>
          </h2>
          <p className="section-copy mx-auto">
            Haz clic en cualquier destino y deja que la IA diseñe tu viaje ideal.
          </p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={fadeUp}
          custom={1}
          className="mb-10 overflow-hidden rounded-[32px] border border-white/70 bg-white/80 p-6 shadow-card backdrop-blur-xl md:p-8"
        >
          <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
            <div>
              <div className="pill mb-4">
                <SlidersHorizontal className="h-3.5 w-3.5 text-sea" />
                Explorar por presupuesto
              </div>
              <h3 className="text-2xl font-semibold text-slate-900">Encuentra destinos que sí encajan con tu presupuesto</h3>
              <p className="mt-3 max-w-xl text-sm leading-7 text-slate-600">
                Ajusta presupuesto total, viajeros y moneda. La plataforma prioriza opciones realistas con mejor relación entre coste, experiencia y logística.
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                <label className="rounded-2xl bg-slate-50 p-4">
                  <span className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <Coins className="h-3.5 w-3.5" /> Presupuesto
                  </span>
                  <input
                    type="range"
                    min={600}
                    max={6000}
                    step={100}
                    value={budget}
                    onChange={(event) => setBudget(Number(event.target.value))}
                    className="w-full accent-coral"
                  />
                  <p className="mt-2 text-sm font-semibold text-slate-900">{new Intl.NumberFormat("es-ES").format(budget)} {currency}</p>
                </label>

                <label className="rounded-2xl bg-slate-50 p-4">
                  <span className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <Users2 className="h-3.5 w-3.5" /> Viajeros
                  </span>
                  <input
                    type="range"
                    min={1}
                    max={6}
                    step={1}
                    value={travelers}
                    onChange={(event) => setTravelers(Number(event.target.value))}
                    className="w-full accent-sea"
                  />
                  <p className="mt-2 text-sm font-semibold text-slate-900">{travelers} {travelers === 1 ? "persona" : "personas"}</p>
                </label>

                <label className="rounded-2xl bg-slate-50 p-4">
                  <span className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <Wallet className="h-3.5 w-3.5" /> Moneda
                  </span>
                  <select
                    value={currency}
                    onChange={(event) => setCurrency(event.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 outline-none transition focus:border-coral"
                  >
                    {currencies.map((item) => (
                      <option key={item.code} value={item.code}>
                        {item.code} · {item.label}
                      </option>
                    ))}
                  </select>
                  <p className="mt-2 text-xs text-slate-500">Visualización estimada para comparar opciones.</p>
                </label>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {filteredDestinations.map((dest) => (
                <button
                  key={dest.name}
                  type="button"
                  onClick={() => onSelectDestination(dest.name)}
                  className="group rounded-[24px] border border-slate-200 bg-white p-4 text-left transition hover:-translate-y-1 hover:border-coral/30 hover:shadow-card"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{dest.name}</p>
                      <p className="text-xs text-slate-500">{dest.country}</p>
                    </div>
                    <span className="pill-sea text-[10px]">{dest.tag}</span>
                  </div>
                  <p className="mt-3 text-xs uppercase tracking-wide text-slate-400">Ideal para</p>
                  <p className="mt-1 text-sm text-slate-700">{dest.idealFor}</p>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="text-xs text-slate-400">Presupuesto orientativo por persona</span>
                    <span className="text-sm font-semibold text-coral">{dest.avgBudget} {currency}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </motion.div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {destinations.map((dest, i) => (
            <motion.button
              key={dest.name}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-40px" }}
              variants={fadeUp}
              custom={i}
              whileHover={{ y: -6, transition: { duration: 0.25 } }}
              onClick={() => onSelectDestination(dest.name)}
              className="group relative h-64 overflow-hidden rounded-2xl shadow-card transition-shadow duration-300 hover:shadow-card-hover sm:h-72"
            >
              <Image
                src={dest.image}
                alt={dest.name}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent transition-opacity duration-300 group-hover:from-black/80" />
              <div className="absolute bottom-0 left-0 w-full p-5 transition-transform duration-300 group-hover:translate-y-[-4px]">
                <span className="mb-2 inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
                  {dest.tag}
                </span>
                <h3 className="text-xl font-bold text-white">{dest.name}</h3>
                <p className="text-sm text-white/70">{dest.country}</p>
              </div>
              <div className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-white opacity-0 backdrop-blur-sm transition-all duration-300 group-hover:opacity-100 group-hover:scale-110">
                <ChevronRight className="h-4 w-4" />
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Footer ─── */
export function Footer() {
  return (
    <footer className="border-t border-slate-200/60 bg-white/50 py-12 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center gap-4 text-center"
        >
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-coral to-orange-400 text-white shadow-md">
              <Compass className="h-4 w-4" />
            </div>
            <span className="text-base font-bold text-slate-900">
              Viajes<span className="text-coral">AI</span>
            </span>
          </div>
          <p className="max-w-md text-sm text-slate-500">
            Planificación inteligente de viajes impulsada por inteligencia artificial.
            Tu próxima aventura comienza aquí.
          </p>
          <p className="text-xs text-slate-400">
            © {new Date().getFullYear()} ViajesAI. Diseñado para planificar mejor.
          </p>
        </motion.div>
      </div>
    </footer>
  );
}
