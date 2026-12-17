import { getInflationSummary } from "@/app/data/demo/loaders/inflationService";
import { getGDPIntelligence } from "@/app/data/demo/services/gdpService";
import { getPopulationSummary } from "@/app/data/demo/loaders/populationService";
import { getWeatherSummary } from "@/app/data/demo/loaders/weatherService";
import { loadTariffs } from "@/app/data/demo/loaders/tariffsLoader";

import ExternalFactorsBriefingClient from "./ExternalFactorsBriefingClient";

interface TariffRecord {
  CustomerSegment?: string;
  EnergyChargePerKWh?: number | string;
  Status?: string;
}

export default async function ExternalFactorsBriefing() {
  const [inflation, gdp, population, weather, rawTariffs] =
    await Promise.all([
      getInflationSummary(),
      getGDPIntelligence(),
      getPopulationSummary(),
      getWeatherSummary(),
      loadTariffs(),
    ]);

  const tariffs: TariffRecord[] = rawTariffs.map(
    (row: unknown): TariffRecord => {
      const tariff = row as Record<string, unknown>;

      return {
        CustomerSegment: String(
          tariff.CustomerSegment ?? ""
        ),
        EnergyChargePerKWh:
          typeof tariff.EnergyChargePerKWh === "number" ||
          typeof tariff.EnergyChargePerKWh === "string"
            ? tariff.EnergyChargePerKWh
            : undefined,
        Status: String(tariff.Status ?? ""),
      };
    }
  );

  return (
    <ExternalFactorsBriefingClient
      inflationRate={inflation.inflationRate}
      gdpData={gdp.historicalData}
      populationData={population.historicalData}
      weatherData={weather.historicalData}
      tariffData={tariffs}
    />
  );
}