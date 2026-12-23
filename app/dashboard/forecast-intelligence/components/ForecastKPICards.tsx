import { getEnergyForecastBaseline } from "@/app/data/demo/services/energyForecastBaselineService";

import { getEnergyConsumptionForecastBaseline } from "@/app/data/demo/services/energyConsumptionForecastBaselineService";

import { getRevenueForecastBaseline } from "@/app/data/demo/services/revenueForecastBaselineService";

import { validateEnergyForecastBaseline } from "@/app/data/demo/services/energyForecastValidationService";

import ForecastKPIClient from "./ForecastKPIClient";

export default async function ForecastKPICards() {
  const [delivered, consumed, revenue, validation] =
    await Promise.all([
      getEnergyForecastBaseline(30),
      getEnergyConsumptionForecastBaseline(30),
      getRevenueForecastBaseline(12),
      validateEnergyForecastBaseline(),
    ]);

  const initialDelivered = delivered.reduce(
    (sum, row) =>
      sum + row.EnergyDeliveredForecastMWh,
    0
  );

  const initialConsumed = consumed.reduce(
    (sum, row) =>
      sum + row.EnergyConsumptionForecastMWh,
    0
  );

  const initialRevenue = revenue.reduce(
    (sum, row) => sum + row.RevenueForecast,
    0
  );

  const accuracy =
    validation.wapePercent !== null
      ? Math.max(0, 100 - validation.wapePercent)
      : null;

  return (
    <ForecastKPIClient
      initialDelivered={initialDelivered}
      initialConsumed={initialConsumed}
      initialRevenue={initialRevenue}
      accuracy={accuracy}
    />
  );
}