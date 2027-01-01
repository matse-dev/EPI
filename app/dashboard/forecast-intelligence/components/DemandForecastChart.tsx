import "server-only";

import fs from "fs";
import path from "path";
import * as XLSX from "xlsx";

import {
  getPeakDemandForecast,
} from "@/app/data/demo/services/peakDemandForecastService";

import DemandForecastChartClient from "./DemandForecastChartClient";

interface AnnualDemandRecord {
  ForecastDate: string;
  ForecastYear: number;
  ForecastPeriodStart: string;
  ForecastPeriodEnd: string;
  Province: string;
  Town: string;
  DemandForecastMW: number | null;
  DemandForecastMethod: string;
  DemandDataCoverage: string;
}

interface AnnualDemandChartRecord {
  ForecastDate: string;
  ForecastYear: number;
  ForecastPeriodStart: string;
  ForecastPeriodEnd: string;
  PeakDemandForecastMW: number;
  Method: string;
  HistoricalDays: number;
  DataCoverage: string;
}

const FORECAST_FILE = path.join(
  "C:\\Users\\matse\\OneDrive\\Monamodi_AI_Projects\\DemoDS",
  "MLOutputs",
  "forecasts_epi_generated.xlsx"
);

// =====================================================
// LOAD ANNUAL PEAK DEMAND FORECASTS
// =====================================================

function loadAnnualDemandForecasts():
  AnnualDemandChartRecord[] {
  if (!fs.existsSync(FORECAST_FILE)) {
    console.warn(
      "EPI annual forecast file not found."
    );
    return [];
  }

  const workbook = XLSX.read(
    fs.readFileSync(FORECAST_FILE),
    { type: "buffer" }
  );

  const worksheet =
    workbook.Sheets["Forecasts"] ??
    workbook.Sheets[workbook.SheetNames[0]];

  if (!worksheet) {
    return [];
  }

  const records =
    XLSX.utils.sheet_to_json<AnnualDemandRecord>(
      worksheet,
      { defval: null }
    );

  const annualTotals = new Map<
    number,
    {
      ForecastDate: string;
      ForecastPeriodStart: string;
      ForecastPeriodEnd: string;
      PeakDemandMW: number;
      Methods: Set<string>;
      Coverage: Set<string>;
    }
  >();

  for (const record of records) {
    const year = Number(record.ForecastYear);

    const periodStart = String(
      record.ForecastPeriodStart ||
      record.ForecastDate ||
      ""
    ).slice(0, 10);

    const periodEnd = String(
      record.ForecastPeriodEnd || ""
    ).slice(0, 10);

    const demand = Number(
      record.DemandForecastMW
    );

    if (
      !Number.isInteger(year) ||
      year < 1 ||
      year > 5 ||
      !/^\d{4}-\d{2}-\d{2}$/.test(periodStart) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(periodEnd) ||
      periodEnd < periodStart ||
      record.DemandForecastMW === null ||
      !Number.isFinite(demand) ||
      demand < 0
    ) {
      continue;
    }

    if (!annualTotals.has(year)) {
      annualTotals.set(year, {
        ForecastDate: periodStart,
        ForecastPeriodStart: periodStart,
        ForecastPeriodEnd: periodEnd,
        PeakDemandMW: 0,
        Methods: new Set<string>(),
        Coverage: new Set<string>(),
      });
    }

    const annual = annualTotals.get(year)!;

    // Indicative sum of location-level peak estimates.
    // Not a simultaneous network-wide peak.
    annual.PeakDemandMW += demand;

    if (record.DemandForecastMethod) {
      annual.Methods.add(
        record.DemandForecastMethod
      );
    }

    if (record.DemandDataCoverage) {
      annual.Coverage.add(
        record.DemandDataCoverage
      );
    }
  }

  return [...annualTotals.entries()]
    .sort(([a], [b]) => a - b)
    .map(([year, annual]) => ({
      ForecastDate: annual.ForecastDate,
      ForecastYear: year,
      ForecastPeriodStart: annual.ForecastPeriodStart,
      ForecastPeriodEnd: annual.ForecastPeriodEnd,

      PeakDemandForecastMW: Number(
        annual.PeakDemandMW.toFixed(4)
      ),

      Method:
        [...annual.Methods].join("; ") ||
        "Annual demand baseline",

      HistoricalDays: 7,

      DataCoverage:
        [...annual.Coverage].join("; ") ||
        "Available location demand records",
    }));
}

// =====================================================
// SERVER COMPONENT
// =====================================================

export default async function DemandForecastChart() {
  const [dailyForecasts, annualForecasts] =
    await Promise.all([
      getPeakDemandForecast(30),
      Promise.resolve(loadAnnualDemandForecasts()),
    ]);

  return (
    <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[500px] flex flex-col overflow-hidden">
      <h2 className="text-xl font-bold text-slate-900 mb-2">
        Peak Demand Forecast (MW)
      </h2>

      <p className="text-sm text-slate-500 mb-3">
        Compare the short-term demand baseline
        with annual location-based demand estimates.
      </p>

      <div className="flex-1 min-h-0">
        <DemandForecastChartClient
          data={dailyForecasts}
          annualData={annualForecasts}
        />
      </div>

      <p className="text-xs text-slate-500 mt-3">
        Annual demand values are indicative sums of
        location-level peak estimates, not a
        simultaneous network-wide peak or a
        validated long-term ML demand forecast.
      </p>
    </div>
  );
}