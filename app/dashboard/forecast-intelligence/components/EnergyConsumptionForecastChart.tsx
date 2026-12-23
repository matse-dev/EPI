import { getEnergyConsumptionForecastBaseline } from "@/app/data/demo/services/energyConsumptionForecastBaselineService";

import EnergyConsumptionForecastClient from "./EnergyConsumptionForecastClient";

export default async function EnergyConsumptionForecastChart() {
  const forecasts =
    await getEnergyConsumptionForecastBaseline(30);

  return (
    <EnergyConsumptionForecastClient data={forecasts} />
  );
}