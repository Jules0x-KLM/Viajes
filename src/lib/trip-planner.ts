import OpenAI from "openai";

import type {
  GeneratedTripPlan,
  TripRequest,
  TripPace,
} from "@/types/trip";

const fallbackRestaurantSets: Record<TripPace, string[]> = {
  relajado: ["brunch panorámico", "bistró local", "wine bar íntimo"],
  equilibrado: ["mercado gastronómico", "restaurante icónico", "cócteles de autor"],
  intenso: ["cafetería de especialidad", "street food premiada", "rooftop animado"],
};

const segmentTypes = ["arrival", "activity", "food", "rest", "night", "hotel"] as const;

const tripPlanSchema = {
  name: "trip_plan",
  schema: {
    type: "object",
    additionalProperties: false,
    required: [
      "destination",
      "travelerSummary",
      "seasonInsight",
      "weatherTip",
      "strategy",
      "budget",
      "budgetOptions",
      "savingsTips",
      "highlights",
      "restaurants",
      "accommodations",
      "flightOptions",
      "itinerary",
      "hiddenGems",
      "routeSuggestions",
      "groupHarmonyNote",
    ],
    properties: {
      destination: { type: "string" },
      travelerSummary: { type: "string" },
      seasonInsight: { type: "string" },
      weatherTip: { type: "string" },
      strategy: { type: "string" },
      budget: {
        type: "object",
        additionalProperties: false,
        required: ["flights", "accommodation", "food", "transport", "activities", "extras", "total"],
        properties: {
          flights: { type: "number" },
          accommodation: { type: "number" },
          food: { type: "number" },
          transport: { type: "number" },
          activities: { type: "number" },
          extras: { type: "number" },
          total: { type: "number" },
        },
      },
      budgetOptions: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          required: ["label", "total", "insight"],
          properties: {
            label: { type: "string" },
            total: { type: "number" },
            insight: { type: "string" },
          },
        },
      },
      savingsTips: { type: "array", items: { type: "string" } },
      highlights: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          required: ["title", "description", "type", "whyItMatches", "bestTime", "estimatedCost"],
          properties: {
            title: { type: "string" },
            description: { type: "string" },
            type: { type: "string" },
            whyItMatches: { type: "string" },
            bestTime: { type: "string" },
            estimatedCost: { type: "string" },
          },
        },
      },
      restaurants: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          required: ["name", "cuisine", "vibe", "priceLevel", "reason", "recommendedDish", "dishPriceRange", "location"],
          properties: {
            name: { type: "string" },
            cuisine: { type: "string" },
            vibe: { type: "string" },
            priceLevel: { type: "string" },
            reason: { type: "string" },
            recommendedDish: { type: "string" },
            dishPriceRange: { type: "string" },
            location: { type: "string" },
          },
        },
      },
      accommodations: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          required: ["name", "area", "style", "nightlyEstimate", "totalEstimate", "reason", "rating", "services", "includesBreakfast"],
          properties: {
            name: { type: "string" },
            area: { type: "string" },
            style: { type: "string" },
            nightlyEstimate: { type: "string" },
            totalEstimate: { type: "string" },
            reason: { type: "string" },
            rating: { type: "number" },
            services: { type: "array", items: { type: "string" } },
            includesBreakfast: { type: "boolean" },
          },
        },
      },
      flightOptions: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          required: ["airline", "departure", "arrival", "duration", "stops", "price", "baggageIncluded", "cabin"],
          properties: {
            airline: { type: "string" },
            departure: { type: "string" },
            arrival: { type: "string" },
            duration: { type: "string" },
            stops: { type: "number" },
            price: { type: "string" },
            baggageIncluded: { type: "boolean" },
            cabin: { type: "string" },
          },
        },
      },
      itinerary: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          required: ["day", "title", "mood", "summary", "alternativePlan", "segments"],
          properties: {
            day: { type: "number" },
            title: { type: "string" },
            mood: { type: "string" },
            summary: { type: "string" },
            alternativePlan: { type: "string" },
            segments: {
              type: "array",
              items: {
                type: "object",
                additionalProperties: false,
                required: ["time", "title", "description", "type", "transport", "distanceMinutes", "estimatedCost"],
                properties: {
                  time: { type: "string" },
                  title: { type: "string" },
                  description: { type: "string" },
                  type: { type: "string", enum: [...segmentTypes, "hotel"] },
                  transport: { type: "string" },
                  distanceMinutes: { type: "number" },
                  estimatedCost: { type: "string" },
                },
              },
            },
          },
        },
      },
      hiddenGems: { type: "array", items: { type: "string" } },
      routeSuggestions: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          required: ["title", "description", "transport", "documentation", "approximateCost", "worthItBecause"],
          properties: {
            title: { type: "string" },
            description: { type: "string" },
            transport: { type: "string" },
            documentation: { type: "string" },
            approximateCost: { type: "string" },
            worthItBecause: { type: "string" },
          },
        },
      },
      groupHarmonyNote: { type: "string" },
    },
  },
  strict: true,
} as const;

function extractJsonPayload(content: string) {
  const trimmed = content.trim();

  if (trimmed.startsWith("```") && trimmed.endsWith("```")) {
    const normalized = trimmed
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "");
    return normalized.trim();
  }

  return trimmed;
}

function normalizeGeneratedPlan(parsed: GeneratedTripPlan, request: TripRequest): GeneratedTripPlan {
  const normalized: GeneratedTripPlan = {
    ...parsed,
    destination: parsed.destination || request.destination,
    travelerSummary: parsed.travelerSummary || "",
    seasonInsight: parsed.seasonInsight || "",
    weatherTip: parsed.weatherTip || "",
    strategy: parsed.strategy || "",
    budget: {
      flights: Number(parsed.budget?.flights || 0),
      accommodation: Number(parsed.budget?.accommodation || 0),
      food: Number(parsed.budget?.food || 0),
      transport: Number(parsed.budget?.transport || 0),
      activities: Number(parsed.budget?.activities || 0),
      extras: Number(parsed.budget?.extras || 0),
      total: Number(parsed.budget?.total || 0),
    },
    budgetOptions: Array.isArray(parsed.budgetOptions) ? parsed.budgetOptions : [],
    savingsTips: Array.isArray(parsed.savingsTips) ? parsed.savingsTips : [],
    highlights: Array.isArray(parsed.highlights) ? parsed.highlights : [],
    restaurants: Array.isArray(parsed.restaurants) ? parsed.restaurants : [],
    accommodations: Array.isArray(parsed.accommodations) ? parsed.accommodations : [],
    flightOptions: Array.isArray(parsed.flightOptions) ? parsed.flightOptions : [],
    itinerary: Array.isArray(parsed.itinerary) ? parsed.itinerary : [],
    hiddenGems: Array.isArray(parsed.hiddenGems) ? parsed.hiddenGems : [],
    routeSuggestions: Array.isArray(parsed.routeSuggestions) ? parsed.routeSuggestions : [],
    groupHarmonyNote: parsed.groupHarmonyNote || "",
  };

  if (normalized.budget.total <= 0) {
    const recomputedTotal =
      normalized.budget.flights +
      normalized.budget.accommodation +
      normalized.budget.food +
      normalized.budget.transport +
      normalized.budget.activities +
      normalized.budget.extras;

    normalized.budget.total = recomputedTotal;
  }

  if (normalized.itinerary.length !== request.days) {
    return {
      ...normalized,
      itinerary: normalized.itinerary.slice(0, request.days),
    };
  }

  return normalized;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function buildBudget(request: TripRequest) {
  const travelerFactor = Math.max(request.travelers, request.travelerProfiles.length || 1);
  const dailyBudget = clamp(Math.round(request.budget / Math.max(request.days, 1)), 60, 800);
  const flights = request.includeFlights ? Math.round(request.budget * 0.28) : 0;
  const accommodation = Math.round(request.budget * (request.accommodationStyle === "premium" ? 0.34 : request.accommodationStyle === "confort" ? 0.28 : 0.22));
  const food = Math.round(request.budget * 0.18);
  const transport = Math.round(request.budget * 0.09);
  const activities = Math.round(request.budget * 0.17);
  const extras = Math.max(request.budget - flights - accommodation - food - transport - activities, Math.round(30 * travelerFactor));

  return {
    flights,
    accommodation,
    food,
    transport,
    activities,
    extras,
    total: flights + accommodation + food + transport + activities + extras,
    dailyBudget,
  };
}

function createSegments(day: number, request: TripRequest) {
  const restaurants = fallbackRestaurantSets[request.pace];
  if (day === 1) {
    return [
      {
        time: "09:00",
        title: "Llegada y traslado al hotel",
        description: `Traslado directo desde el aeropuerto a tu alojamiento en ${request.destination}. Deja las maletas y empieza sin estrés.`,
        type: "arrival" as const,
        transport: "Taxi o transporte público",
        distanceMinutes: 30,
        estimatedCost: "15–25 " + request.currency,
      },
      {
        time: "12:30",
        title: "Check-in y descanso",
        description: "Regístrate en el hotel, descansa, date una ducha y oriéntate en el barrio antes de salir.",
        type: "hotel" as const,
        transport: "A pie",
        distanceMinutes: 0,
        estimatedCost: "Incluido",
      },
      {
        time: "17:00",
        title: "Primera exploración ligera",
        description: `Caminata corta por una zona icónica de ${request.destination} para tomar el pulso de la ciudad.`,
        type: "activity" as const,
        transport: "A pie",
        distanceMinutes: 10,
        estimatedCost: "Gratuito",
      },
      {
        time: "20:00",
        title: `Cena de bienvenida – ${restaurants[0]}`,
        description: "Empieza el viaje con una experiencia gastronómica acogedora y cercana al hotel.",
        type: "food" as const,
        transport: "A pie",
        distanceMinutes: 5,
        estimatedCost: "25–40 " + request.currency,
      },
    ];
  }

  const isLastDay = day === request.days;
  if (isLastDay) {
    return [
      {
        time: "08:00",
        title: "Desayuno y check-out del hotel",
        description: "Desayuna con calma, prepara el equipaje y haz el check-out antes del mediodía.",
        type: "hotel" as const,
        transport: "A pie",
        distanceMinutes: 0,
        estimatedCost: "Incluido",
      },
      {
        time: "10:00",
        title: "Actividad final cerca del aeropuerto",
        description: "Aprovecha las horas antes del vuelo con una actividad o zona comercial bien conectada.",
        type: "activity" as const,
        transport: "Metro o taxi",
        distanceMinutes: 15,
        estimatedCost: "10–20 " + request.currency,
      },
      {
        time: "13:00",
        title: "Almuerzo ligero de despedida",
        description: "Última comida local antes del traslado final al aeropuerto.",
        type: "food" as const,
        transport: "A pie",
        distanceMinutes: 5,
        estimatedCost: "15–25 " + request.currency,
      },
      {
        time: "15:30",
        title: "Traslado al aeropuerto",
        description: "Sal con margen suficiente para llegar sin prisas y pasar los controles con calma.",
        type: "arrival" as const,
        transport: "Taxi o metro",
        distanceMinutes: 35,
        estimatedCost: "15–25 " + request.currency,
      },
    ];
  }

  return [
    {
      time: "08:30",
      title: "Desayuno en barrio local",
      description: `Desayuno en un café del barrio antes de comenzar la jornada en ${request.destination}.`,
      type: "food" as const,
      transport: "A pie",
      distanceMinutes: 5,
      estimatedCost: "8–14 " + request.currency,
    },
    {
      time: "10:00",
      title: "Bloque principal de experiencias",
      description: "Combina un ícono del destino con una propuesta menos conocida según los gustos del grupo.",
      type: "activity" as const,
      transport: "Metro o a pie",
      distanceMinutes: 15,
      estimatedCost: "10–25 " + request.currency,
    },
    {
      time: "13:30",
      title: `Almuerzo – ${restaurants[1]}`,
      description: "Pausa gastronómica con propuesta auténtica y buena relación calidad-precio.",
      type: "food" as const,
      transport: "A pie",
      distanceMinutes: 8,
      estimatedCost: "18–30 " + request.currency,
    },
    {
      time: "16:00",
      title: "Descanso o exploración libre",
      description: request.pace === "intenso"
        ? "Pausa breve antes del siguiente bloque de actividades."
        : "Ventana flexible para descanso, compras o café.",
      type: "rest" as const,
      transport: "A pie",
      distanceMinutes: 0,
      estimatedCost: "Gratuito",
    },
    {
      time: "19:30",
      title: `Cierre del día – ${restaurants[2]}`,
      description: "Termina con música en vivo, mirador o cena con ambiente local.",
      type: "night" as const,
      transport: "Metro o taxi",
      distanceMinutes: 12,
      estimatedCost: "25–45 " + request.currency,
    },
  ];
}

export function generateMockTripPlan(request: TripRequest): GeneratedTripPlan {
  const budget = buildBudget(request);
  const primaryInterests = Array.from(new Set([
    ...request.activityPreferences,
    ...request.specialInterests,
    ...request.travelerProfiles.flatMap((traveler) => traveler.interests),
  ])).slice(0, 5);

  return {
    destination: request.destination,
    travelerSummary: `Viaje de ${request.days} días para ${request.travelers} persona(s), con enfoque ${request.pace}, estilo ${request.travelStyle} y prioridades en ${primaryInterests.join(", ") || "exploración local"}.`,
    seasonInsight: `Viajar en ${request.travelMonth} puede darte una mezcla ideal entre clima, energía local y disponibilidad de planes memorables.`,
    weatherTip: "Consulta clima 72 horas antes para ajustar ropa, reservas al aire libre y horarios de amanecer/atardecer.",
    strategy: "Se prioriza una secuencia lógica por barrios, combinando lugares emblemáticos, pausas reales y experiencias poco obvias para evitar fatiga y maximizar descubrimiento.",
    budget: {
      flights: budget.flights,
      accommodation: budget.accommodation,
      food: budget.food,
      transport: budget.transport,
      activities: budget.activities,
      extras: budget.extras,
      total: budget.total,
    },
    budgetOptions: [
      {
        label: "Ahorro inteligente",
        total: Math.round(budget.total * 0.84),
        insight: "Reduce el costo durmiendo entre semana fuera del centro y combinando menús del día con transporte público.",
      },
      {
        label: "Balance ideal",
        total: budget.total,
        insight: "Mantiene buen hotel, dos experiencias premium y margen suficiente para improvisar.",
      },
      {
        label: "Premium memorable",
        total: Math.round(budget.total * 1.32),
        insight: "Suma alojamiento superior, cenas icónicas y traslados más cómodos.",
      },
    ],
    savingsTips: [
      "Reservar actividades de alto interés en horarios de primera hora suele reducir filas y mejorar la experiencia.",
      "Separar vuelo y hotel puede abrir mejores combinaciones que los paquetes cerrados.",
      "Elegir dos comidas estrella y mantener el resto flexible evita sobrepasar el presupuesto sin perder calidad.",
    ],
    highlights: [
      {
        title: "Amanecer cinematográfico",
        description: `Empieza un día clave con una caminata al amanecer en una zona icónica de ${request.destination} para sentir la ciudad antes del bullicio.`,
        type: "Experiencia emocional",
        whyItMatches: "Encaja con viajeros que valoran momentos memorables, fotos y calma al inicio del día.",
        bestTime: "Temprano por la mañana",
        estimatedCost: "Bajo",
      },
      {
        title: "Rincón local poco obvio",
        description: "Incluye un café, mercado o calle con identidad local que suele quedar fuera de las guías rápidas.",
        type: "Hidden gem",
        whyItMatches: "Aporta autenticidad y sensación de descubrimiento genuino.",
        bestTime: "Media mañana",
        estimatedCost: "Bajo a medio",
      },
      {
        title: "Plan nocturno con narrativa",
        description: "Cierra una noche con música en vivo, mirador o bar histórico según el equilibrio entre cultura y ambiente del grupo.",
        type: "Nocturno",
        whyItMatches: "Convierte la noche en recuerdo, no solo en un hueco del itinerario.",
        bestTime: "Después de cenar",
        estimatedCost: "Medio",
      },
    ],
    restaurants: [
      {
        name: "Mesa Atlas",
        cuisine: "Cocina local contemporánea",
        vibe: "Cálido y elegante",
        priceLevel: "$$$",
        reason: "Ideal para una cena de bienvenida con identidad local y servicio consistente.",
        recommendedDish: "Bacalao confitado con crema de patata ahumada",
        dishPriceRange: `22–32 ${request.currency}`,
        location: "Centro histórico",
      },
      {
        name: "Mercado Brújula",
        cuisine: "Puestos variados y street food curada",
        vibe: "Dinámico y social",
        priceLevel: "$$",
        reason: "Permite que cada viajero elija algo diferente sin romper la logística del grupo.",
        recommendedDish: "Tosta de trufa con jamón ibérico",
        dishPriceRange: `10–18 ${request.currency}`,
        location: "Barrio del mercado",
      },
      {
        name: "Casa Nómada",
        cuisine: "Degustación creativa",
        vibe: "Experiencia premium",
        priceLevel: "$$$$",
        reason: "Perfecto para una noche especial si quieres elevar la parte gastronómica del viaje.",
        recommendedDish: "Menú degustación 7 pasos del chef",
        dishPriceRange: `65–95 ${request.currency}`,
        location: "Barrio de diseño",
      },
      {
        name: "La Terraza del Puerto",
        cuisine: "Mariscos y cocina mediterránea",
        vibe: "Vistas al mar, fresco y relajado",
        priceLevel: "$$",
        reason: "Ideal para una comida con paisaje. Fresquísimo y sin pretensiones.",
        recommendedDish: "Pulpo a la brasa con patatas alioli",
        dishPriceRange: `18–28 ${request.currency}`,
        location: "Zona portuaria",
      },
      {
        name: "Café Barrio Este",
        cuisine: "Brunch y cafetería de especialidad",
        vibe: "Hipster tranquilo, ideal para el desayuno",
        priceLevel: "$",
        reason: "Perfecto para comenzar el día con energía y buen café de origen.",
        recommendedDish: "Tostada de aguacate con salmón y huevo poché",
        dishPriceRange: `9–14 ${request.currency}`,
        location: "Barrio bohemio",
      },
    ],
    accommodations: [
      {
        name: "Casa Horizonte",
        area: "Zona céntrica caminable",
        style: request.accommodationStyle,
        nightlyEstimate: `${Math.round(budget.accommodation / Math.max(request.days - 1, 1))} ${request.currency}`,
        totalEstimate: `${budget.accommodation} ${request.currency}`,
        reason: "Equilibra acceso a transporte, ambiente agradable y buena relación entre comodidad y costo.",
        rating: 4.3,
        services: ["WiFi gratuito", "Desayuno incluido", "Recepción 24h", "Consigna de equipaje"],
        includesBreakfast: true,
      },
      {
        name: "Patio del Viajero",
        area: "Barrio con cafés y vida local",
        style: "confort",
        nightlyEstimate: `${Math.round((budget.accommodation * 0.82) / Math.max(request.days - 1, 1))} ${request.currency}`,
        totalEstimate: `${Math.round(budget.accommodation * 0.82)} ${request.currency}`,
        reason: "Buena opción si quieres ahorrar sin perder encanto ni ubicación conveniente.",
        rating: 4.0,
        services: ["WiFi gratuito", "Patio interior", "Consigna de equipaje"],
        includesBreakfast: false,
      },
      {
        name: "Hotel Mirador Premium",
        area: "Barrio histórico con vistas",
        style: "premium",
        nightlyEstimate: `${Math.round((budget.accommodation * 1.35) / Math.max(request.days - 1, 1))} ${request.currency}`,
        totalEstimate: `${Math.round(budget.accommodation * 1.35)} ${request.currency}`,
        reason: "La opción más completa: vistas, spa, desayuno buffet y ubicación de lujo.",
        rating: 4.7,
        services: ["WiFi gratuito", "Desayuno buffet", "Spa & gimnasio", "Valet parking", "Concierge 24h"],
        includesBreakfast: true,
      },
    ],
    flightOptions: request.includeFlights ? [
      {
        airline: "Iberia",
        departure: "08:45",
        arrival: "12:20",
        duration: "2h 35min",
        stops: 0,
        price: `${Math.round(budget.flights * 0.45)} ${request.currency}`,
        baggageIncluded: true,
        cabin: "Economy",
      },
      {
        airline: "Vueling",
        departure: "14:15",
        arrival: "17:50",
        duration: "2h 35min",
        stops: 0,
        price: `${Math.round(budget.flights * 0.38)} ${request.currency}`,
        baggageIncluded: false,
        cabin: "Economy",
      },
      {
        airline: "Air Europa",
        departure: "06:10",
        arrival: "11:55",
        duration: "3h 45min",
        stops: 1,
        price: `${Math.round(budget.flights * 0.32)} ${request.currency}`,
        baggageIncluded: true,
        cabin: "Economy",
      },
    ] : [],
    itinerary: Array.from({ length: request.days }, (_, index) => ({
      day: index + 1,
      title: index === 0 ? "Bienvenida con ritmo suave" : `Exploración inteligente ${index + 1}`,
      mood: request.pace === "relajado" ? "Calma con descubrimiento" : request.pace === "equilibrado" ? "Ritmo armónico" : "Alta energía bien organizada",
      summary: index === 0 ? "La primera jornada prioriza adaptación, una actividad ligera y una cena memorable." : "Se mezclan íconos, sabores y pausas reales con una lógica geográfica eficiente.",
      alternativePlan: "Si cambia el clima o el ánimo del grupo, cambia el bloque central por un museo, spa urbano o ruta gastronómica cubierta.",
      segments: createSegments(index + 1, request),
    })),
    hiddenGems: [
      "Busca una librería-café, patio escondido o galería pequeña en el segundo o tercer día para romper la ruta clásica.",
      "Dedica una franja al atardecer en un mirador menos masivo para vivir el destino con menos ruido y mejores vistas.",
      "Pregunta por eventos efímeros locales: mercados temporales, conciertos íntimos o ferias culturales de temporada.",
    ],
    routeSuggestions: [
      {
        title: "Escapada extra si tienes margen",
        description: `Si después de ${request.destination} todavía tienes energía, añade una ciudad o pueblo cercano durante 1 o 2 días para ampliar la experiencia.`,
        transport: "Tren rápido o vuelo corto según distancia.",
        documentation: "Verifica requisitos migratorios, visados y cobertura de seguro si cruzas frontera.",
        approximateCost: `${Math.round(budget.dailyBudget * 1.8)} a ${Math.round(budget.dailyBudget * 3.2)} ${request.currency}`,
        worthItBecause: "Suma contraste cultural y sensación de viaje más grande sin rehacer toda la logística.",
      },
    ],
    groupHarmonyNote: request.travelerProfiles.length > 1
      ? "El plan reparte protagonismo entre cultura, gastronomía, exploración y descanso para que cada perfil tenga al menos un momento fuerte por día."
      : "El itinerario se adapta a tus preferencias principales, con espacio para improvisar sin perder la estructura base.",
  };
}

function buildPrompt(request: TripRequest) {
  const adults = (request as TripRequest & { adults?: number }).adults ?? request.travelers;
  const kids = (request as TripRequest & { kids?: number }).kids ?? 0;
  const currency = request.currency || "USD";

  return `
Eres un planificador de viajes experto y preciso. Responde SOLO en español y SOLO con JSON válido.

Perfil del viaje:
${JSON.stringify(request)}

REGLAS CRÍTICAS DE PLANIFICACIÓN REALISTA:
1. Día de llegada: el primer segmento SIEMPRE es el traslado del aeropuerto al hotel. NUNCA planifiques restaurante o actividad antes del check-in. Orden: aeropuerto → hotel (check-in) → descanso → primera actividad suave.
2. Último día: considera check-out (11:00-12:00) y traslado al aeropuerto. Solo actividades cercanas o de camino.
3. Cada segmento DEBE tener: transport (metro/taxi/caminando/tren/autobús), distanceMinutes (minutos de traslado realista), estimatedCost (coste en ${currency} o "Gratuito").
4. Si el usuario no renta coche, prioriza hoteles bien comunicados en transporte público.
5. Restaurantes DEBEN incluir: recommendedDish (plato concreto y apetitoso), dishPriceRange (ej: "18–26 ${currency}"), location (barrio o zona exacta).
6. Hoteles DEBEN incluir: rating (1.0–5.0), services (WiFi, piscina, gimnasio, etc.), includesBreakfast (boolean), totalEstimate (total estancia en ${currency}).
7. ${request.includeFlights ? `Genera 3 opciones de vuelo realistas con aerolíneas reales (Iberia, Air France, Lufthansa, American Airlines, etc.). Cada opción con horario, escalas, precio en ${currency}.` : "El array flightOptions debe estar vacío []."}
8. Los horarios deben ser realistas considerando distancias y tiempos de traslado.
9. Presupuesto distribuido entre ${request.days} días para ${adults} adulto(s)${kids > 0 ? ` y ${kids} niño(s)` : ""}.
10. Incluye mínimo 5 restaurantes variados y mínimo 3 hoteles con distintos niveles de precio.
11. No repitas lugares ni restaurantes en el itinerario.

Formato: JSON puro sin markdown ni bloques de código.
`;
}

function wait(ms: number) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function getOpenAIErrorStatus(error: unknown) {
  if (typeof error !== "object" || error === null) return undefined;

  const withStatus = error as { status?: unknown };
  return typeof withStatus.status === "number" ? withStatus.status : undefined;
}

function isRetryableOpenAIError(error: unknown) {
  const status = getOpenAIErrorStatus(error);
  return status === 429 || status === 500 || status === 502 || status === 503 || status === 504;
}

export async function generateTripPlan(request: TripRequest): Promise<GeneratedTripPlan> {
  const apiKey = process.env.OPENAI_API_KEY;
  const strictOpenAI = process.env.REQUIRE_OPENAI === "true";

  if (!apiKey) {
    throw new Error(
      strictOpenAI
        ? "OPENAI_API_KEY no está configurada y REQUIRE_OPENAI está activo."
        : "Falta configurar OPENAI_API_KEY.",
    );
  }

  const client = new OpenAI({ apiKey });
  const startedAt = Date.now();
  const maxAttempts = 2;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const response = await client.chat.completions.create({
        model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
        temperature: 0.7,
        top_p: 0.9,
        max_completion_tokens: 4000,
        response_format: {
          type: "json_schema",
          json_schema: tripPlanSchema,
        },
        messages: [
          {
            role: "system",
            content: "Eres un planificador de viajes experto, preciso y creativo. Responde únicamente con JSON válido en español.",
          },
          {
            role: "user",
            content: buildPrompt(request),
          },
        ],
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error("OpenAI no devolvió contenido para el itinerario.");
      }

      const parsed = JSON.parse(extractJsonPayload(content)) as GeneratedTripPlan;
      const normalized = normalizeGeneratedPlan(parsed, request);

      if (!normalized.destination || !normalized.itinerary || !Array.isArray(normalized.itinerary) || normalized.itinerary.length === 0) {
        throw new Error("OpenAI devolvió un formato inválido para el itinerario.");
      }

      const elapsed = Date.now() - startedAt;
      const totalTokens = response.usage?.total_tokens;
      console.info(
        `[AI] itinerary generated in ${elapsed}ms${typeof totalTokens === "number" ? ` · tokens=${totalTokens}` : ""}`,
      );

      return normalized;
    } catch (error) {
      lastError = error;

      if (attempt < maxAttempts && isRetryableOpenAIError(error)) {
        await wait(450 * attempt);
        continue;
      }

      break;
    }
  }

  const status = getOpenAIErrorStatus(lastError);
  if (status === 429) {
    throw new Error("Límite de uso de IA alcanzado temporalmente. Intenta de nuevo en unos minutos.");
  }

  throw new Error(
    lastError instanceof Error
      ? lastError.message
      : strictOpenAI
        ? "No se pudo generar el itinerario con OpenAI."
        : "No se pudo generar el itinerario con IA.",
  );
}
