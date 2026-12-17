import { getPopulationSummary } from "@/app/data/demo/loaders/populationService";

import PopulationGrowthIntelligenceClient from "./PopulationGrowthIntelligenceClient";

export default async function PopulationGrowthIntelligence() {
  const population = await getPopulationSummary();

  return (
    <PopulationGrowthIntelligenceClient
      data={population.historicalData}
    />
  );
}