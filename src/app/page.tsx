import { defaultTripRequest } from "@/lib/constants";
import { generateMockTripPlan } from "@/lib/trip-planner";
import { PlannerExperience } from "@/components/planner-experience";

export default function Home() {
  const initialPlan = generateMockTripPlan(defaultTripRequest);

  return <PlannerExperience initialPlan={initialPlan} />;
}
