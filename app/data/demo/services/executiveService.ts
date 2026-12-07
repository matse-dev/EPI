import { getEnergyBalance } from "../loaders/energyBalanceService";
import { loadCustomers } from "../loaders/customersLoader";

import { getForecastAnalytics } from "./forecastAnalyticsService";
import { getGeographicSummary } from "./geographicService";
import { getExternalFactors } from "./externalFactorsService";

export async function getExecutiveSummary() {
  const balance = await getEnergyBalance();
  const forecast = await getForecastAnalytics();
  const geographic = await getGeographicSummary();
  const external = await getExternalFactors();

  const latestForecast = forecast.latest;

  return {
    energyDeliveredGWh:
      (balance.deliveredKwh / 1000000).toFixed(2),

    energyConsumedGWh:
      (balance.consumedKwh / 1000000).toFixed(2),

    revenueAtRisk:
      (
        (balance.varianceKwh * 10) /
        1000000
      ).toFixed(2),

    forecastAccuracy:
      forecast.forecasts.length > 0
        ? (
            forecast.forecasts.reduce(
              (sum: number, item: any) =>
                sum +
                Number(item.ConfidenceScore || 0),
              0
            ) / forecast.forecasts.length
          ).toFixed(1)
        : "0",

    dataConfidence:
      Number(
        latestForecast?.ConfidenceScore || 0
      ).toFixed(0),

    forecastRisk:
      latestForecast?.ForecastRisk || "Unknown",

    recommendation:
      latestForecast?.Recommendation ||
      "No recommendation available.",

    provinces: geographic.provinces,

    towns: geographic.towns,

    inflationRate:
      external.inflationRate,
  };
}

export async function getRevenueContributionByIndustry() {
  const customers: any[] =
    await loadCustomers();

  const grouped = customers.reduce(
    (
      acc: Record<string, number>,
      customer
    ) => {
      const industry =
        customer.Industry || "Unknown";

      acc[industry] =
        (acc[industry] || 0) + 1;

      return acc;
    },
    {}
  );

  return Object.entries(grouped).map(
    ([name, value]) => ({
      name,
      value,
    })
  );
}