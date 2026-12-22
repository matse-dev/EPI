import { getEnergyBalance } from "../loaders/energyBalanceService";
import { loadCustomers } from "../loaders/customersLoader";
import { loadRevenue } from "../loaders/revenueLoader";

import { getEnergyDeliveredAnalytics } from "./energyDeliveredService";
import { getForecastAnalytics } from "./forecastAnalyticsService";
import { getGeographicSummary } from "./geographicService";
import { getExternalFactors } from "./externalFactorsService";

function toNumber(value: unknown): number {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : 0;
  }

  if (value === null || value === undefined) {
    return 0;
  }

  const cleaned = String(value)
    .replace(/R/gi, "")
    .replace(/\s/g, "")
    .replace(",", ".")
    .replace("%", "");

  const number = Number(cleaned);

  return Number.isFinite(number) ? number : 0;
}

export async function getExecutiveSummary() {
  const [
    balance,
    delivery,
    revenue,
    forecast,
    geographic,
    external,
  ] = await Promise.all([
    getEnergyBalance(),
    getEnergyDeliveredAnalytics(),
    loadRevenue(),
    getForecastAnalytics(),
    getGeographicSummary(),
    getExternalFactors(),
  ]);

  const revenueRecords = revenue as Record<
    string,
    unknown
  >[];

  const totalRevenue = revenueRecords.reduce(
    (sum, row) =>
      sum + toNumber(row.RevenueAmount),
    0
  );

  const totalCollected = revenueRecords.reduce(
    (sum, row) =>
      sum + toNumber(row.CollectedAmount),
    0
  );

  const totalOutstanding = revenueRecords.reduce(
    (sum, row) =>
      sum + toNumber(row.OutstandingAmount),
    0
  );

  const latestForecast = forecast.latest;

  const forecastAccuracy =
    forecast.forecasts.length > 0
      ? forecast.forecasts.reduce(
          (sum: number, item: any) =>
            sum + toNumber(item.ConfidenceScore),
          0
        ) / forecast.forecasts.length
      : 0;

  return {
    // Energy Delivered
    energyDeliveredGWh:
      (delivery.totalDeliveredKWh / 1000000).toFixed(2),

    // Matched Energy Consumed
    energyConsumedGWh:
      (balance.consumedKwh / 1000000).toFixed(2),

    // Recorded Revenue
    totalRevenue,
    totalCollected,
    totalOutstanding,

    revenueMillion:
      (totalRevenue / 1000000).toFixed(2),

    collectedMillion:
      (totalCollected / 1000000).toFixed(2),

    outstandingMillion:
      (totalOutstanding / 1000000).toFixed(2),

    // Retained for existing components
    revenueAtRisk:
      (totalOutstanding / 1000000).toFixed(2),

    // Forecast
    forecastAccuracy:
      forecastAccuracy.toFixed(1),

    dataConfidence:
      toNumber(
        latestForecast?.ConfidenceScore
      ).toFixed(0),

    forecastRisk:
      latestForecast?.ForecastRisk || "Unknown",

    recommendation:
      latestForecast?.Recommendation ||
      "No recommendation available.",

    // Geographic
    provinces: geographic.provinces,
    towns: geographic.towns,

    // External Factors
    inflationRate: external.inflationRate,

    // Energy Balance Coverage
    energyBalanceCoverage:
      balance.coverage.energyCoveragePercent,

    intervalCoverage:
      balance.coverage.intervalCoveragePercent,

    revenueSource: "Recorded Revenue",
  };
}

export async function getRevenueContributionByIndustry() {
  const [customers, revenue] = await Promise.all([
    loadCustomers(),
    loadRevenue(),
  ]);

  const customerIndustryMap = new Map<
    string,
    string
  >();

  for (const customer of customers) {
    const customerID = String(
      customer.CustomerID ?? ""
    ).trim();

    if (!customerID) {
      continue;
    }

    customerIndustryMap.set(
      customerID,
      String(
        customer.Industry ?? "Unknown"
      ).trim()
    );
  }

  const grouped = new Map<string, number>();

  for (const row of revenue) {
    const customerID = String(
      row.CustomerID ?? ""
    ).trim();

    const industry =
      customerIndustryMap.get(customerID) ??
      "Unknown";

    const amount = toNumber(
      row.RevenueAmount
    );

    grouped.set(
      industry,
      (grouped.get(industry) ?? 0) + amount
    );
  }

  return Array.from(grouped.entries())
    .map(([name, value]) => ({
      name,
      value: Number(value.toFixed(2)),
    }))
    .sort((a, b) => b.value - a.value);
}