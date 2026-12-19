import { getExternalFactors } from "@/app/data/demo/services/externalFactorsService";
import { getInflationSummary } from "@/app/data/demo/loaders/inflationService";
import { getGDPIntelligence } from "@/app/data/demo/services/gdpService";
import { getPopulationSummary } from "@/app/data/demo/loaders/populationService";
import { getWeatherSummary } from "@/app/data/demo/loaders/weatherService";

import ExternalFactorKPICardsClient from "./ExternalFactorKPICardsClient";

export default async function ExternalFactorKPICards() {
  const [factors, inflation, gdp, population, weather] =
    await Promise.all([
      getExternalFactors(),
      getInflationSummary(),
      getGDPIntelligence(),
      getPopulationSummary(),
      getWeatherSummary(),
    ]);

  return (
    <ExternalFactorKPICardsClient
      gdpData={gdp.historicalData}
      populationData={population.historicalData}
      weatherData={weather.historicalData}
      inflationRate={inflation.inflationRate}
      populationGrowthRate={null}
      weatherRisk={null}
      tariffImpact={factors.tariffImpact}
    />
  );
}