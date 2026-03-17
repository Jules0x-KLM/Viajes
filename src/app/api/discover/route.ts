import { NextResponse } from "next/server";
import OpenAI from "openai";
import type { DiscoveredDestination, SurpriseTripInput } from "@/types/trip";

/* ─── Mock fallback ─────────────────────────────────────────────────────────── */

function mockDestinations(input: SurpriseTripInput): DiscoveredDestination[] {
  const { budget, currency, days } = input;
  const perDay = Math.round(budget / days);

  const all: DiscoveredDestination[] = [
    {
      name: "Lisboa",
      country: "Portugal",
      continent: "Europa",
      estimatedCost: Math.round(budget * 0.72),
      estimatedCostFormatted: `${Math.round(budget * 0.72).toLocaleString()} ${currency}`,
      recommendedDays: days,
      experienceType: "Ciudad & Cultura",
      shortDescription: "Siete colinas, fado, pastéis de nata y atardeceres sobre el Tejo. Una de las capitales europeas más auténticas y económicas.",
      highlights: ["Alfama", "Torre de Belém", "Mercado da Ribeira", "Barrio del Chiado"],
      climate: "Templado mediterráneo",
      vibeTag: "Romántico",
      flightEstimate: `~${Math.round(budget * 0.22).toLocaleString()} ${currency}`,
      hotelEstimate: `${Math.round(perDay * 0.38).toLocaleString()} ${currency}/noche`,
      unsplashKeyword: "lisbon-portugal",
    },
    {
      name: "Bangkok",
      country: "Tailandia",
      continent: "Asia",
      estimatedCost: Math.round(budget * 0.58),
      estimatedCostFormatted: `${Math.round(budget * 0.58).toLocaleString()} ${currency}`,
      recommendedDays: days,
      experienceType: "Gastronomía & Templos",
      shortDescription: "Street food legendario, templos dorados y night markets que no duermen. Asia a un precio difícil de igualar.",
      highlights: ["Wat Pho", "Chatuchak Market", "Río Chao Phraya", "Khao San Road"],
      climate: "Tropical húmedo",
      vibeTag: "Aventura",
      flightEstimate: `~${Math.round(budget * 0.30).toLocaleString()} ${currency}`,
      hotelEstimate: `${Math.round(perDay * 0.18).toLocaleString()} ${currency}/noche`,
      unsplashKeyword: "bangkok-thailand",
    },
    {
      name: "Roma",
      country: "Italia",
      continent: "Europa",
      estimatedCost: Math.round(budget * 0.88),
      estimatedCostFormatted: `${Math.round(budget * 0.88).toLocaleString()} ${currency}`,
      recommendedDays: days,
      experienceType: "Historia & Gastronomía",
      shortDescription: "La Ciudad Eterna: Coliseo, Vaticano, trattorie centenarias y gelato en cada esquina. Historia que puedes comer.",
      highlights: ["Coliseo Romano", "Vaticano", "Fontana de Trevi", "Trastevere"],
      climate: "Mediterráneo soleado",
      vibeTag: "Cultural",
      flightEstimate: `~${Math.round(budget * 0.25).toLocaleString()} ${currency}`,
      hotelEstimate: `${Math.round(perDay * 0.40).toLocaleString()} ${currency}/noche`,
      unsplashKeyword: "rome-italy",
    },
    {
      name: "Tokio",
      country: "Japón",
      continent: "Asia",
      estimatedCost: Math.round(budget * 0.95),
      estimatedCostFormatted: `${Math.round(budget * 0.95).toLocaleString()} ${currency}`,
      recommendedDays: days,
      experienceType: "Modernidad & Tradición",
      shortDescription: "Neón y templos conviven con una precisión asombrosa. Sushi de mercado, jardines zen y tren bala incluidos.",
      highlights: ["Shibuya Crossing", "Templo Senso-ji", "Shinjuku", "Monte Fuji day trip"],
      climate: "Templado estacional",
      vibeTag: "Icónico",
      flightEstimate: `~${Math.round(budget * 0.35).toLocaleString()} ${currency}`,
      hotelEstimate: `${Math.round(perDay * 0.32).toLocaleString()} ${currency}/noche`,
      unsplashKeyword: "tokyo-japan",
    },
    {
      name: "Buenos Aires",
      country: "Argentina",
      continent: "América del Sur",
      estimatedCost: Math.round(budget * 0.55),
      estimatedCostFormatted: `${Math.round(budget * 0.55).toLocaleString()} ${currency}`,
      recommendedDays: days,
      experienceType: "Tango & Ciudad Viva",
      shortDescription: "La París de Sudamérica: steakhouses legendarios, barrios con identidad propia y noches que empiezan tarde.",
      highlights: ["La Boca", "Palermo", "San Telmo", "Puerto Madero"],
      climate: "Templado oceánico",
      vibeTag: "Nocturno",
      flightEstimate: `~${Math.round(budget * 0.28).toLocaleString()} ${currency}`,
      hotelEstimate: `${Math.round(perDay * 0.20).toLocaleString()} ${currency}/noche`,
      unsplashKeyword: "buenos-aires-argentina",
    },
    {
      name: "Barcelona",
      country: "España",
      continent: "Europa",
      estimatedCost: Math.round(budget * 0.82),
      estimatedCostFormatted: `${Math.round(budget * 0.82).toLocaleString()} ${currency}`,
      recommendedDays: days,
      experienceType: "Arte & Playa",
      shortDescription: "Gaudí, tapas, Barceloneta y una energía urbana única. La ciudad que lo tiene todo en pocos kilómetros.",
      highlights: ["Sagrada Família", "Park Güell", "La Boqueria", "El Born"],
      climate: "Mediterráneo cálido",
      vibeTag: "Vibrante",
      flightEstimate: `~${Math.round(budget * 0.22).toLocaleString()} ${currency}`,
      hotelEstimate: `${Math.round(perDay * 0.38).toLocaleString()} ${currency}/noche`,
      unsplashKeyword: "barcelona-spain",
    },
  ];

  // Return destinations that fit within budget
  return all.filter((d) => d.estimatedCost <= budget * 1.1).slice(0, 6);
}

/* ─── OpenAI schema ─────────────────────────────────────────────────────────── */

const discoverSchema = {
  name: "discovered_destinations",
  schema: {
    type: "object",
    additionalProperties: false,
    required: ["destinations"],
    properties: {
      destinations: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          required: [
            "name", "country", "continent", "estimatedCost",
            "estimatedCostFormatted", "recommendedDays", "experienceType",
            "shortDescription", "highlights", "climate", "vibeTag",
            "flightEstimate", "hotelEstimate", "unsplashKeyword",
          ],
          properties: {
            name: { type: "string" },
            country: { type: "string" },
            continent: { type: "string" },
            estimatedCost: { type: "number" },
            estimatedCostFormatted: { type: "string" },
            recommendedDays: { type: "number" },
            experienceType: { type: "string" },
            shortDescription: { type: "string" },
            highlights: { type: "array", items: { type: "string" } },
            climate: { type: "string" },
            vibeTag: { type: "string" },
            flightEstimate: { type: "string" },
            hotelEstimate: { type: "string" },
            unsplashKeyword: { type: "string" },
          },
        },
      },
    },
  },
  strict: true,
} as const;

/* ─── Route handler ─────────────────────────────────────────────────────────── */

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as SurpriseTripInput;
    const { budget, currency, travelers, days, origin } = body;

    if (!budget || budget <= 0) {
      return NextResponse.json({ error: "Presupuesto inválido." }, { status: 400 });
    }

    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      const destinations = mockDestinations(body);
      return NextResponse.json({ destinations, mock: true });
    }

    const client = new OpenAI({ apiKey });

    const prompt = `
Eres un experto en viajes. Dado el siguiente perfil de viajero, sugiere 6 destinos realistas y variados.

Perfil:
- Presupuesto total: ${budget.toLocaleString()} ${currency}
- Viajeros: ${travelers} persona(s)
- Duración: ${days} días
- Ciudad de salida: ${origin}
- Presupuesto por persona: ~${Math.round(budget / travelers).toLocaleString()} ${currency}

REGLAS:
1. Los destinos deben ser ALCANZABLES con el presupuesto dado, incluyendo vuelos desde ${origin}.
2. Varía los continentes: incluye al menos Europa, Asia y América si el presupuesto lo permite.
3. estimatedCost = costo total del viaje para todo el grupo (vuelos + hotel + comida + actividades).
4. estimatedCostFormatted = el costo formateado en ${currency}, ejemplo: "2,400 ${currency}".
5. flightEstimate = estimado de vuelo ida y vuelta por persona, ejemplo: "~450 ${currency}".
6. hotelEstimate = precio por noche en ${currency}, ejemplo: "80 ${currency}/noche".
7. unsplashKeyword = palabra clave en inglés para buscar fotos del destino, ej: "paris-france".
8. highlights = 4 atracciones icónicas del destino.
9. vibeTag = una palabra descriptiva: Romántico, Cultural, Aventura, Icónico, Relajante, Gastronomía, Naturaleza, Vibrante.
10. Responde SOLO con JSON válido en español.
`;

    const response = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
      temperature: 0.8,
      max_completion_tokens: 2500,
      response_format: { type: "json_schema", json_schema: discoverSchema },
      messages: [
        { role: "system", content: "Eres un experto planificador de viajes. Responde únicamente con JSON válido en español." },
        { role: "user", content: prompt },
      ],
    });

    const content = response.choices[0]?.message?.content;
    if (!content) throw new Error("OpenAI no devolvió contenido.");

    const parsed = JSON.parse(content) as { destinations: DiscoveredDestination[] };
    return NextResponse.json({ destinations: parsed.destinations, mock: false });
  } catch (error) {
    console.error("[API /discover]", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Error al descubrir destinos." },
      { status: 500 },
    );
  }
}
