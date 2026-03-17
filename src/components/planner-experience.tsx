"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { GeneratedTripPlan, TripRequest } from "@/types/trip";
import { defaultTripRequest } from "@/lib/constants";
import { ItineraryView } from "@/components/itinerary-view";
import { Navbar } from "./navbar";
import { LandingHero, FeaturesSection, DestinationsSection, Footer } from "./landing-sections";
import { TripWizard } from "./trip-wizard";
import { AiProgress } from "./ai-progress";
import { SurpriseTripFlow } from "./surprise-trip";

type AppView = "landing" | "wizard" | "itinerary" | "surprise-trip";

interface Props {
  initialPlan: GeneratedTripPlan;
}

export function PlannerExperience({ initialPlan }: Props) {
  const [view, setView] = useState<AppView>("landing");
  const [tripRequest, setTripRequest] = useState<TripRequest>(defaultTripRequest);
  const [plan, setPlan] = useState<GeneratedTripPlan>(initialPlan);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startPlanning = (destination?: string) => {
    if (destination) {
      setTripRequest((prev) => ({ ...prev, destination }));
    }
    setError(null);
    setView("wizard");
  };

  const startSurpriseTrip = () => {
    setError(null);
    setIsGenerating(false);
    setView("surprise-trip");
  };

  const generatePlan = async (request: TripRequest) => {
    setTripRequest(request);
    setIsGenerating(true);
    setError(null);
    setView("itinerary");

    try {
      const res = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || `Error del servidor (${res.status})`);
      }

      if (data.plan) {
        setPlan(data.plan);
      } else {
        throw new Error("Respuesta invalida del servidor");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo generar el itinerario con IA."
      );
      setView("wizard");
    } finally {
      setIsGenerating(false);
    }
  };

  const goHome = () => {
    setError(null);
    setIsGenerating(false);
    setView("landing");
  };

  return (
    <div className="min-h-screen">
      <Navbar
        onLogoClick={goHome}
        onStartPlanning={() => startPlanning()}
        onStartSurpriseTrip={startSurpriseTrip}
        showCta={view === "landing"}
      />

      <AnimatePresence mode="wait">
        {view === "landing" && (
          <motion.main
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <LandingHero onStartPlanning={startPlanning} />
            <FeaturesSection />
            <DestinationsSection onSelectDestination={startPlanning} />
            <Footer />
          </motion.main>
        )}

        {view === "wizard" && (
          <motion.main
            key="wizard"
            className="pt-20"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <TripWizard
              initialData={tripRequest}
              onGenerate={generatePlan}
              onBack={goHome}
            />
          </motion.main>
        )}

        {view === "itinerary" && (
          <motion.main
            key="itinerary"
            className="pt-20"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {isGenerating ? (
              <AiProgress destination={tripRequest.destination} />
            ) : (
              <ItineraryView
                plan={plan}
                request={tripRequest}
                error={error}
                onNewTrip={goHome}
                onEditTrip={() => {
                  setError(null);
                  setView("wizard");
                }}
              />
            )}
          </motion.main>
        )}

        {view === "surprise-trip" && (
          <motion.main
            key="surprise-trip"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <SurpriseTripFlow
              onSelectDestination={startPlanning}
              onBack={goHome}
            />
          </motion.main>
        )}
      </AnimatePresence>
    </div>
  );
}
