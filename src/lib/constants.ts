import type { TravelerProfile, TripRequest } from "@/types/trip";

export const interestOptions = [
  "Naturaleza",
  "Gastronomia",
  "Museos",
  "Cultura",
  "Aventura",
  "Compras",
  "Arquitectura",
  "Bienestar",
  "Fotografia",
  "Playa",
  "Senderismo",
  "Conciertos",
  "Arte",
  "Historia",
  "Fiesta",
];

export const foodOptions = [
  "Comida callejera",
  "Cocina local",
  "Fine dining",
  "Cafés bonitos",
  "Opciones vegetarianas",
  "Bares de autor",
];

export const starterTraveler = (index = 1): TravelerProfile => ({
  id: `traveler-${index}`,
  name: `Viajero ${index}`,
  interests: index === 1 ? ["Cultura", "Gastronomía"] : [],
  foodPreferences: index === 1 ? ["Cocina local"] : [],
  notes: "",
});

export const currencies = [
  { code: "USD", symbol: "$", label: "USD — Dólar americano" },
  { code: "EUR", symbol: "€", label: "EUR — Euro" },
  { code: "GBP", symbol: "£", label: "GBP — Libra esterlina" },
  { code: "MXN", symbol: "$", label: "MXN — Peso mexicano" },
  { code: "ARS", symbol: "$", label: "ARS — Peso argentino" },
  { code: "COP", symbol: "$", label: "COP — Peso colombiano" },
  { code: "CLP", symbol: "$", label: "CLP — Peso chileno" },
  { code: "BRL", symbol: "R$", label: "BRL — Real brasileño" },
  { code: "JPY", symbol: "¥", label: "JPY — Yen japonés" },
  { code: "CNY", symbol: "¥", label: "CNY — Yuan chino" },
  { code: "CAD", symbol: "$", label: "CAD — Dólar canadiense" },
  { code: "AUD", symbol: "$", label: "AUD — Dólar australiano" },
];

export const interestIcons: Record<string, string> = {
  Naturaleza: "🌿",
  Gastronomía: "🍽️",
  Museos: "🏛️",
  Fiesta: "🎉",
  Cultura: "🎭",
  Aventura: "🧗",
  Compras: "🛍️",
  Arquitectura: "🏛️",
  Bienestar: "🧘",
  Fotografía: "📷",
  Playa: "🏖️",
  Senderismo: "🥾",
  Conciertos: "🎵",
  Arte: "🎨",
  Historia: "📜",
};

export const defaultTripRequest: TripRequest = {
  destination: "New York City",
  days: 5,
  budget: 3200,
  currency: "USD",
  travelers: 2,
  adults: 2,
  kids: 0,
  rooms: 1,
  travelStyle: "pareja",
  hasKids: false,
  pace: "equilibrado",
  travelMonth: "octubre",
  includeFlights: true,
  accommodationStyle: "confort",
  activityPreferences: ["Gastronomía", "Cultura", "Miradores"],
  specialInterests: ["Jazz", "Barrios con identidad", "Experiencias locales"],
  travelerProfiles: [
    {
      id: "traveler-1",
      name: "Ana",
      interests: ["Museos", "Cultura", "Historia"],
      foodPreferences: ["Fine dining", "Cocina local"],
      notes: "Prefiere mañanas activas y tardes tranquilas.",
    },
    {
      id: "traveler-2",
      name: "Luis",
      interests: ["Gastronomía", "Bares", "Vida nocturna"],
      foodPreferences: ["Bares de autor", "Comida callejera"],
      notes: "Busca jazz, rooftops y rincones menos turísticos.",
    },
  ],
  notes: "Queremos una mezcla entre planes icónicos y lugares escondidos, con buena comida y ritmo equilibrado.",
};
