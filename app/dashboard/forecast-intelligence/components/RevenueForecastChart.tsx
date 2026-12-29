import "server-only";

import {
  getMLRevenueForecast,
} from "@/app/data/demo/services/mlRevenueForecastService";

import RevenueForecastClient from "./RevenueForecastClient";

export default async function RevenueForecastChart() {
  const result = await getMLRevenueForecast();

  const annualTotals = new Map<
    number,
    {
      ForecastYear: number;
      ForecastPeriodStart: string;
      ForecastPeriodEnd: string;
      RevenueForecast: number;
    }
  >();

  for (const record of result.Records) {
    const year = Number(record.ForecastYear);

    const revenue = Number(
      record.RevenueForecast
    );

    if (
      !Number.isInteger(year) ||
      year < 1 ||
      year > 5 ||
      !Number.isFinite(revenue) ||
      revenue < 0
    ) {
      continue;
    }

    if (!annualTotals.has(year)) {
      annualTotals.set(year, {
        ForecastYear: year,

        ForecastPeriodStart:
          record.ForecastPeriodStart,

        ForecastPeriodEnd:
          record.ForecastPeriodEnd,

        RevenueForecast: 0,
      });
    }

    annualTotals.get(year)!.RevenueForecast +=
      revenue;
  }

  const forecasts = [...annualTotals.values()]
    .sort(
      (a, b) =>
        a.ForecastYear - b.ForecastYear
    )
    .map((record) => ({
      ForecastMonth:
        `Year ${record.ForecastYear}`,

      ForecastYear:
        record.ForecastYear,

      ForecastPeriodStart:
        record.ForecastPeriodStart,

      ForecastPeriodEnd:
        record.ForecastPeriodEnd,

      RevenueForecast:
        Number(
          record.RevenueForecast.toFixed(2)
        ),

      Method:
        "ML Consumption Forecast × Historical Tariff Allocation",

      HistoricalMonths: 0,
    }));

  return (
    <RevenueForecastClient
      data={forecasts}
    />
  );
}