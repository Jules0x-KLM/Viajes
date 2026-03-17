export type TravelStyle = "solo" | "pareja" | "amigos" | "familia";
export type TripPace = "relajado" | "equilibrado" | "intenso";

/* ─── Surprise Trip ──────────────────────────────────────────────────────────── */

export interface SurpriseTripInput {
  budget: number;
  currency: string;
  travelers: number;
  adults: number;
  kids: number;
  days: number;
  origin: string;
}

export interface DiscoveredDestination {
  name: string;
  country: string;
  continent: string;
  estimatedCost: number;
  estimatedCostFormatted: string;
  recommendedDays: number;
  experienceType: string;
  shortDescription: string;
  highlights: string[];
  climate: string;
  vibeTag: string;
  flightEstimate: string;
  hotelEstimate: string;
  unsplashKeyword: string;
}

export interface TravelerProfile {
  id: string;
  name: string;
  interests: string[];
  foodPreferences: string[];
  notes?: string;
}

export interface TripRequest {
  destination: string;
  days: number;
  budget: number;
  currency: string;
  travelers: number;
  adults: number;
  kids: number;
  rooms: number;
  travelStyle: TravelStyle;
  hasKids: boolean;
  pace: TripPace;
  travelMonth: string;
  departureDate?: string;
  returnDate?: string;
  includeFlights: boolean;
  accommodationStyle: "económico" | "confort" | "premium";
  activityPreferences: string[];
  specialInterests: string[];
  travelerProfiles: TravelerProfile[];
  notes?: string;
}

export interface BudgetBreakdown {
  flights: number;
  accommodation: number;
  food: number;
  transport: number;
  activities: number;
  extras: number;
  total: number;
}

export interface BudgetOption {
  label: string;
  total: number;
  insight: string;
}

export interface ExperienceRecommendation {
  title: string;
  description: string;
  type: string;
  whyItMatches: string;
  bestTime: string;
  estimatedCost: string;
  visitDurationMinutes?: number;
}

export interface DiningRecommendation {
  name: string;
  cuisine: string;
  vibe: string;
  priceLevel: string;
  reason: string;
  recommendedDish?: string;
  dishPriceRange?: string;
  location?: string;
}

export interface RouteSuggestion {
  title: string;
  description: string;
  transport: string;
  documentation: string;
  approximateCost: string;
  worthItBecause: string;
}

export interface DailyPlanSegment {
  time: string;
  title: string;
  description: string;
  type: "arrival" | "activity" | "food" | "rest" | "night" | "hotel";
  transport?: string;
  distanceMinutes?: number;
  estimatedCost?: string;
}

export interface DailyPlan {
  day: number;
  title: string;
  mood: string;
  summary: string;
  alternativePlan: string;
  segments: DailyPlanSegment[];
}

export interface AccommodationSuggestion {
  name: string;
  area: string;
  style: string;
  nightlyEstimate: string;
  totalEstimate?: string;
  reason: string;
  rating?: number;
  services?: string[];
  includesBreakfast?: boolean;
}

export interface FlightOption {
  airline: string;
  departure: string;
  arrival: string;
  duration: string;
  stops: number;
  price: string;
  baggageIncluded: boolean;
  cabin: string;
}

export interface DestinationSuggestion {
  name: string;
  country: string;
  continent: string;
  estimatedCost: string;
  recommendedDays: number;
  highlights: string[];
  climate: string;
  bestFor: string;
}

export interface GeneratedTripPlan {
  destination: string;
  travelerSummary: string;
  seasonInsight: string;
  weatherTip: string;
  strategy: string;
  budget: BudgetBreakdown;
  budgetOptions: BudgetOption[];
  savingsTips: string[];
  highlights: ExperienceRecommendation[];
  restaurants: DiningRecommendation[];
  accommodations: AccommodationSuggestion[];
  flightOptions?: FlightOption[];
  itinerary: DailyPlan[];
  hiddenGems: string[];
  routeSuggestions: RouteSuggestion[];
  groupHarmonyNote: string;
}
