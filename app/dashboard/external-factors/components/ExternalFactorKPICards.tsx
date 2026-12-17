import { getExternalFactors } from "@/app/data/demo/services/externalFactorsService";

import { getInflationSummary } from "@/app/data/demo/loaders/inflationService";

import { getGDPIntelligence } from "@/app/data/demo/services/gdpService";

import ExternalFactorKPICardsClient from "./ExternalFactorKPICardsClient";

export default async function ExternalFactorKPICards() {
  const [factors, inflation, gdp] = await Promise.all([
    getExternalFactors(),
    getInflationSummary(),
    getGDPIntelligence(),
  ]);

  return (
    <ExternalFactorKPICardsClient
      gdpData={gdp.historicalData}
      inflationRate={inflation.inflationRate}
      populationGrowthRate={factors.populationGrowthRate}
      weatherRisk={factors.weatherRisk}
      tariffImpact={factors.tariffImpact}
    />
  );
}