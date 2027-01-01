import "server-only";

import * as XLSX from "xlsx";
import fs from "fs";
import path from "path";

import EnergyDeliveredForecastClient from "./EnergyDeliveredForecastClient";

interface MLDeliveryForecastRecord {
  ForecastDate: string;
  ForecastYear: number;
  ForecastPeriodStart: string;
  ForecastPeriodEnd: string;
  Province: string;
  Town: string;
  EnergyType: string;
  ForecastMWh: number;
  ForecastQuality: string;
  ForecastMethod: string;
  ObservedHistoricalDays: number;
}

interface EnergyForecastRecord {
  ForecastDate: string;
  ForecastYear: number;
  ForecastPeriodStart: string;
  ForecastPeriodEnd: string;
  EnergyDeliveredForecastMWh: number;
  Method: string;
  HistoricalDays: number;
}

const FORECAST_FILE = path.join(
  "C:\\Users\\matse\\OneDrive\\Monamodi_AI_Projects\\DemoDS",
  "MLOutputs",
  "ml_future_delivery_forecast.xlsx"
);

function loadMLDeliveryForecasts(): EnergyForecastRecord[] {
  if (!fs.existsSync(FORECAST_FILE)) {
    console.warn(
      "ML delivery forecast file not found."
    );
    return [];
  }

  const workbook = XLSX.read(
    fs.readFileSync(FORECAST_FILE),
    { type: "buffer" }
  );

  const worksheet =
    workbook.Sheets["DeliveryForecast"] ??
    workbook.Sheets[workbook.SheetNames[0]];

  if (!worksheet) {
    return [];
  }

  const records =
    XLSX.utils.sheet_to_json<MLDeliveryForecastRecord>(
      worksheet,
      { defval: "" }
    );

  const annualTotals = new Map<
    number,
    {
      ForecastDate: string;
      ForecastPeriodStart: string;
      ForecastPeriodEnd: string;
      EnergyMWh: number;
      Methods: Set<string>;
      HistoricalDays: number;
    }
  >();

  for (const record of records) {
    if (
      record.EnergyType !== "DELIVERY" ||
      record.ForecastQuality !== "OBSERVED_HISTORY"
    ) {
      continue;
    }

    const forecastYear = Number(record.ForecastYear);

    const periodStart = String(
      record.ForecastPeriodStart ||
      record.ForecastDate ||
      ""
    ).slice(0, 10);

    const periodEnd = String(
      record.ForecastPeriodEnd || ""
    ).slice(0, 10);

    const energy = Number(record.ForecastMWh);

    if (
      !Number.isInteger(forecastYear) ||
      forecastYear < 1 ||
      forecastYear > 5 ||
      !/^\d{4}-\d{2}-\d{2}$/.test(periodStart) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(periodEnd) ||
      periodEnd < periodStart ||
      !Number.isFinite(energy) ||
      energy < 0
    ) {
      continue;
    }

    if (!annualTotals.has(forecastYear)) {
      annualTotals.set(forecastYear, {
        ForecastDate: periodStart,
        ForecastPeriodStart: periodStart,
        ForecastPeriodEnd: periodEnd,
        EnergyMWh: 0,
        Methods: new Set<string>(),
        HistoricalDays: 0,
      });
    }

    const annual = annualTotals.get(forecastYear)!;

    annual.EnergyMWh += energy;

    const method = String(
      record.ForecastMethod ?? ""
    ).trim();

    if (method) {
      annual.Methods.add(method);
    }

    const historicalDays = Number(
      record.ObservedHistoricalDays
    );

    if (
      Number.isFinite(historicalDays) &&
      historicalDays >= 0
    ) {
      annual.HistoricalDays = Math.max(
        annual.HistoricalDays,
        historicalDays
      );
    }
  }

  return [...annualTotals.entries()]
    .sort(([a], [b]) => a - b)
    .map(([forecastYear, annual]) => ({
      ForecastDate: annual.ForecastDate,
      ForecastYear: forecastYear,
      ForecastPeriodStart: annual.ForecastPeriodStart,
      ForecastPeriodEnd: annual.ForecastPeriodEnd,
      EnergyDeliveredForecastMWh: Number(
        annual.EnergyMWh.toFixed(6)
      ),
      Method:
        annual.Methods.size > 0
          ? [...annual.Methods].sort().join("; ")
          : "Model not specified",
      HistoricalDays: annual.HistoricalDays,
    }));
}

export default async function EnergyDeliveredForecastChart() {
  const forecasts = loadMLDeliveryForecasts();

  return (
    <EnergyDeliveredForecastClient data={forecasts} />
  );
}