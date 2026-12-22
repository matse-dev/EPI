import { getEnergyForecastBaseline } from "@/app/data/demo/services/energyForecastBaselineService";
import EnergyDeliveredForecastClient from "./EnergyDeliveredForecastClient";

export default async function EnergyDeliveredForecastChart() {
  const forecasts = await getEnergyForecastBaseline(30);

  return (
    <EnergyDeliveredForecastClient data={forecasts} />
  );
}