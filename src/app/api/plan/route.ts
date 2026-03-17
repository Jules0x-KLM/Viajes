import { NextResponse } from "next/server";

import { starterTraveler } from "@/lib/constants";
import { generateTripPlan } from "@/lib/trip-planner";
import type { TravelerProfile, TripRequest } from "@/types/trip";

function toStringArray(value: unknown) {
  if (!Array.isArray(value)) return [];

  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
}

function toTravelerProfiles(value: unknown, travelers: number): TravelerProfile[] {
  if (!Array.isArray(value)) {
    return Array.from({ length: travelers }, (_, index) => starterTraveler(index + 1));
  }

  const parsed = value
    .filter((item): item is Record<string, unknown> => typeof item === "object" && item !== null)
    .map((profile, index) => {
      const fallback = starterTraveler(index + 1);
      const name = typeof profile.name === "string" && profile.name.trim().length > 0
        ? profile.name.trim()
        : fallback.name;

      return {
        id: `traveler-${index + 1}`,
        name,
        interests: toStringArray(profile.interests),
        foodPreferences: toStringArray(profile.foodPreferences),
        notes: typeof profile.notes === "string" ? profile.notes.trim() : "",
      };
    });

  if (parsed.length === 0) {
    return Array.from({ length: travelers }, (_, index) => starterTraveler(index + 1));
  }

  return parsed.slice(0, travelers);
}

function normalizeRequest(payload: unknown): TripRequest {
  if (!payload || typeof payload !== "object") {
    throw new Error("Solicitud inválida.");
  }

  const source = payload as Record<string, unknown>;
  const destination = typeof source.destination === "string" ? source.destination.trim() : "";
  const days = Math.min(30, Math.max(1, Number(source.days) || 0));
  const budget = Math.max(1, Number(source.budget) || 0);
  const travelers = Math.min(20, Math.max(1, Number(source.travelers) || 1));

  if (!destination) {
    throw new Error("El destino es obligatorio.");
  }

  const travelStyle = source.travelStyle;
  const pace = source.pace;
  const accommodationStyle = source.accommodationStyle;

  return {
    destination,
    days,
    budget,
    currency: typeof source.currency === "string" && source.currency.trim().length > 0
      ? source.currency.trim().toUpperCase()
      : "USD",
    travelers,
    adults: Math.min(travelers, Math.max(1, Number(source.adults) || travelers)),
    kids: Math.max(0, Number(source.kids) || 0),
    rooms: Math.min(10, Math.max(1, Number(source.rooms) || 1)),
    travelStyle:
      travelStyle === "solo" ||
      travelStyle === "pareja" ||
      travelStyle === "amigos" ||
      travelStyle === "familia"
        ? travelStyle
        : "pareja",
    hasKids: Boolean(source.hasKids),
    pace: pace === "relajado" || pace === "equilibrado" || pace === "intenso" ? pace : "equilibrado",
    travelMonth:
      typeof source.travelMonth === "string" && source.travelMonth.trim().length > 0
        ? source.travelMonth.trim().toLowerCase()
        : "octubre",
    includeFlights: source.includeFlights !== false,
    accommodationStyle:
      accommodationStyle === "económico" || accommodationStyle === "confort" || accommodationStyle === "premium"
        ? accommodationStyle
        : "confort",
    activityPreferences: toStringArray(source.activityPreferences),
    specialInterests: toStringArray(source.specialInterests),
    travelerProfiles: toTravelerProfiles(source.travelerProfiles, travelers),
    notes: typeof source.notes === "string" ? source.notes.trim() : "",
  };
}

export async function POST(request: Request) {
  const startedAt = Date.now();

  try {
    const body = normalizeRequest(await request.json());

    const plan = await generateTripPlan(body);

    console.info(`[API] /api/plan OK in ${Date.now() - startedAt}ms`);

    return NextResponse.json({ plan });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "No se pudo generar el itinerario con IA.";

    const status =
      message.includes("Solicitud inválida") ||
      message.includes("obligatorio") ||
      message.includes("incomplet")
        ? 400
        : 500;

    console.error(`[API] /api/plan FAIL in ${Date.now() - startedAt}ms · status=${status} · ${message}`);

    return NextResponse.json(
      { error: message },
      { status },
    );
  }
}
