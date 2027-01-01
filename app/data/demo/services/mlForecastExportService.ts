import "server-only";

import * as XLSX from "xlsx";
import fs from "fs";
import path from "path";

import {
  generateMLFutureForecasts,
  type MLFutureForecastRecord,
} from "./mlFutureForecastService";

import {
  getMLRevenueForecast,
  type MLRevenueForecastRecord,
} from "./mlRevenueForecastService";

import {
  getAnnualPeakDemandForecast,
  type AnnualPeakDemandForecastRecord,
} from "./peakDemandForecastService";

const DATA_DIRECTORY =
  "C:\\Users\\matse\\OneDrive\\Monamodi_AI_Projects\\DemoDS";

const OUTPUT_DIRECTORY = path.join(
  DATA_DIRECTORY,
  "MLOutputs"
);

const EPI_FORECAST_OUTPUT = path.join(
  OUTPUT_DIRECTORY,
  "forecasts_epi_generated.xlsx"
);

const MAX_FORECAST_YEARS = 5;

export interface MLForecastExportResult {
  ForecastYears: number;
  ForecastDays: number;
  GeneratedAt: string;

  ForecastStartDate: string | null;
  ForecastEndDate: string | null;

  DeliveryRecords: number;
  ConsumptionRecords: number;

  ApprovedDeliveryRecords: number;
  ApprovedConsumptionRecords: number;

  ProvisionalRecords: number;
  EstimatedHistoryRecords: number;
  ExcludedLocations: number;

  RevenueForecastRecords: number;
  RevenueUnmatchedRecords: number;

  DemandForecastRecords: number;
  DemandUnmatchedRecords: number;

  Files: {
    Delivery: string;
    Consumption: string;
    EPI: string;
  };
}

// =====================================================
// HELPERS
// =====================================================

function normalise(value: unknown): string {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

function locationYearKey(
  province: string,
  town: string,
  forecastYear: number
): string {
  return JSON.stringify([
    normalise(province),
    normalise(town),
    forecastYear,
  ]);
}

// =====================================================
// WRITE EXCEL WORKBOOK
// =====================================================

function writeWorkbook(
  filePath: string,
  sheetName: string,
  records: Record<string, unknown>[]
): void {
  if (records.length === 0) {
    throw new Error(
      `Cannot export empty forecast: ${sheetName}`
    );
  }

  const workbook = XLSX.utils.book_new();

  const worksheet = XLSX.utils.json_to_sheet(
    records
  );

  XLSX.utils.book_append_sheet(
    workbook,
    worksheet,
    sheetName
  );

  const buffer = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "buffer",
    compression: true,
  });

  fs.writeFileSync(filePath, buffer);

  const stats = fs.statSync(filePath);

  if (stats.size === 0) {
    throw new Error(
      `Generated workbook is empty: ${sheetName}`
    );
  }

  console.log("Excel forecast exported:", {
    filePath,
    records: records.length,
    bytes: stats.size,
  });
}

// =====================================================
// DELIVERY AND CONSUMPTION EXPORT RECORDS
// =====================================================

function toExportRecords(
  records: MLFutureForecastRecord[]
): Record<string, unknown>[] {
  return records.map((record) => ({
    ForecastDate: record.Date,
    ForecastYear: record.ForecastYear,

    ForecastPeriodStart:
      record.ForecastPeriodStart,

    ForecastPeriodEnd:
      record.ForecastPeriodEnd,

    Province: record.Province,
    Town: record.Town,
    EnergyType: record.EnergyType,

    ForecastKWh: record.ForecastKWh,
    ForecastMWh: record.ForecastMWh,

    ForecastMethod: record.ForecastMethod,
    ForecastQuality: record.ForecastQuality,

    ObservedHistoricalDays:
      record.ObservedHistoricalDays,

    EstimatedHistoricalDays:
      record.EstimatedHistoricalDays,

    ApprovalStatus:
      record.ForecastQuality === "LOW_DATA_FALLBACK"
        ? "PROVISIONAL"
        : record.ForecastQuality === "ESTIMATED_HISTORY"
        ? "REVIEW_REQUIRED"
        : "ELIGIBLE_FOR_REVIEW",

    ForecastGeneratedAt:
      record.ForecastGeneratedAt,

    DataOrigin: record.DataOrigin,
  }));
}

function isEligibleForEPI(
  record: MLFutureForecastRecord
): boolean {
  return record.ForecastQuality === "OBSERVED_HISTORY";
}

// =====================================================
// ML REVENUE LOOKUP
// =====================================================

function buildRevenueLookup(
  forecasts: MLRevenueForecastRecord[]
): Map<string, MLRevenueForecastRecord> {
  const lookup = new Map<
    string,
    MLRevenueForecastRecord
  >();

  for (const record of forecasts) {
    const key = locationYearKey(
      record.Province,
      record.Town,
      record.ForecastYear
    );

    if (lookup.has(key)) {
      throw new Error(
        `Duplicate ML revenue forecast: ${key}`
      );
    }

    if (
      !Number.isFinite(record.RevenueForecast) ||
      record.RevenueForecast < 0
    ) {
      throw new Error(
        `Invalid ML revenue forecast: ${key}`
      );
    }

    lookup.set(key, record);
  }

  return lookup;
}

// =====================================================
// DEMAND LOOKUP
// =====================================================

function buildDemandLookup(
  forecasts: AnnualPeakDemandForecastRecord[]
): Map<string, AnnualPeakDemandForecastRecord> {
  const lookup = new Map<
    string,
    AnnualPeakDemandForecastRecord
  >();

  for (const record of forecasts) {
    const key = locationYearKey(
      record.Province,
      record.Town,
      record.ForecastYear
    );

    if (lookup.has(key)) {
      throw new Error(
        `Duplicate demand forecast: ${key}`
      );
    }

    if (
      !Number.isFinite(
        record.PeakDemandForecastMW
      ) ||
      record.PeakDemandForecastMW < 0
    ) {
      throw new Error(
        `Invalid demand forecast: ${key}`
      );
    }

    lookup.set(key, record);
  }

  return lookup;
}

// =====================================================
// FORECAST QUALITY
// =====================================================

function getForecastRisk(
  record: MLFutureForecastRecord
): string {
  switch (record.ForecastQuality) {
    case "OBSERVED_HISTORY":
      return "LONG_TERM_VALIDATION_PENDING";

    case "ESTIMATED_HISTORY":
      return "ESTIMATED_HISTORY_REVIEW_REQUIRED";

    case "LOW_DATA_FALLBACK":
      return "INSUFFICIENT_HISTORY";

    default:
      return "REVIEW_REQUIRED";
  }
}

function getForecastRecommendation(
  record: MLFutureForecastRecord,
  revenueAvailable: boolean,
  demandAvailable: boolean
): string {
  const recommendations: string[] = [];

  if (record.ForecastQuality === "OBSERVED_HISTORY") {
    recommendations.push(
      "Validate long-term forecasting accuracy before operational use"
    );
  }

  if (record.ForecastQuality === "ESTIMATED_HISTORY") {
    recommendations.push(
      "Review estimated historical observations"
    );
  }

  if (record.ForecastQuality === "LOW_DATA_FALLBACK") {
    recommendations.push(
      "Obtain additional historical energy data"
    );
  }

  if (!revenueAvailable) {
    recommendations.push(
      "Revenue forecast unavailable: review customer and tariff coverage"
    );
  }

  if (!demandAvailable) {
    recommendations.push(
      "Demand forecast unavailable: review demand data coverage"
    );
  }

  return recommendations.join("; ");
}

// =====================================================
// EPI FORECAST OUTPUT
// =====================================================

function toEPIForecastRecords(
  records: MLFutureForecastRecord[],
  revenueLookup: Map<
    string,
    MLRevenueForecastRecord
  >,
  demandLookup: Map<
    string,
    AnnualPeakDemandForecastRecord
  >
): Record<string, unknown>[] {
  return records
    .filter(
      (record) =>
        record.EnergyType === "CONSUMPTION" &&
        isEligibleForEPI(record)
    )
    .map((record) => {
      const key = locationYearKey(
        record.Province,
        record.Town,
        record.ForecastYear
      );

      const revenue = revenueLookup.get(key);
      const demand = demandLookup.get(key);

      const revenueMatches =
        revenue?.ForecastPeriodStart ===
          record.ForecastPeriodStart &&
        revenue?.ForecastPeriodEnd ===
          record.ForecastPeriodEnd;

      const demandMatches =
        demand?.ForecastPeriodStart ===
          record.ForecastPeriodStart &&
        demand?.ForecastPeriodEnd ===
          record.ForecastPeriodEnd;

      const revenueForecast =
        revenue && revenueMatches
          ? revenue.RevenueForecast
          : null;

      const demandForecast =
        demand && demandMatches
          ? demand.PeakDemandForecastMW
          : null;

      const revenueAvailable =
        revenueForecast !== null;

      const demandAvailable =
        demandForecast !== null;

      return {
        ForecastDate: record.Date,
        ForecastYear: record.ForecastYear,

        ForecastPeriodStart:
          record.ForecastPeriodStart,

        ForecastPeriodEnd:
          record.ForecastPeriodEnd,

        Province: record.Province,
        Town: record.Town,

        CustomerSegment: "",

        ConsumptionForecastMWh:
          record.ForecastMWh,

        DemandForecastMW:
          demandForecast,

        RevenueForecast:
          revenueForecast,

        CustomerGrowthForecast: null,
        ConfidenceScore: null,

        ModelQuality:
          "NOT_YET_VALIDATED_FOR_LONG_TERM_FORECAST",

        ModelQualityMethod:
          "Historical validation and backtesting available; 1–5-year forecast accuracy not yet validated",

        ForecastRisk:
          getForecastRisk(record),

        PrimaryDriver:
          "HISTORICAL_ENERGY_CONSUMPTION",

        Recommendation:
          getForecastRecommendation(
            record,
            revenueAvailable,
            demandAvailable
          ),

        RevenueForecastMethod:
          revenueAvailable
            ? revenue!.Method
            : "UNAVAILABLE",

        RevenueDataCoverage:
          revenueAvailable
            ? revenue!.TariffBasis
            : "NO MATCHING CUSTOMER OR TARIFF DATA",

        RevenueHistoricalMonths:
          revenueAvailable
            ? revenue!.HistoricalMonths
            : null,

        RevenueDataOrigin:
          revenueAvailable
            ? revenue!.DataOrigin
            : "UNAVAILABLE",

        RevenueCustomerCount:
          revenueAvailable
            ? revenue!.CustomerCount
            : null,

        RevenueMatchedCustomerCount:
          revenueAvailable
            ? revenue!.MatchedCustomerCount
            : null,

        RevenueAllocatedConsumptionKWh:
          revenueAvailable
            ? revenue!.AllocatedConsumptionKWh
            : null,

        DemandForecastMethod:
          demandAvailable
            ? demand!.Method
            : "UNAVAILABLE",

        DemandDataCoverage:
          demandAvailable
            ? demand!.DataCoverage
            : "NO MATCHING DEMAND DATA",

        DemandHistoricalDays:
          demandAvailable
            ? demand!.HistoricalDays
            : null,
      };
    });
}

// =====================================================
// MAIN FORECAST EXPORT
// =====================================================

export async function exportMLFutureForecasts(
  forecastYears: number
): Promise<MLForecastExportResult> {
  if (
    !Number.isInteger(forecastYears) ||
    forecastYears < 1 ||
    forecastYears > MAX_FORECAST_YEARS
  ) {
    throw new Error(
      "Forecast years must be between 1 and 5."
    );
  }

  const result =
    await generateMLFutureForecasts(
      forecastYears
    );

  if (
    !result.ForecastStartDate ||
    !result.ForecastEndDate ||
    result.Records.length === 0
  ) {
    throw new Error(
      "Annual ML forecast generation returned no records."
    );
  }

  const delivery = result.Records.filter(
    (record) =>
      record.EnergyType === "DELIVERY"
  );

  const consumption = result.Records.filter(
    (record) =>
      record.EnergyType === "CONSUMPTION"
  );

  if (
    delivery.length === 0 ||
    consumption.length === 0
  ) {
    throw new Error(
      "Both delivery and consumption forecasts are required."
    );
  }

  const approvedDelivery =
    delivery.filter(isEligibleForEPI);

  const approvedConsumption =
    consumption.filter(isEligibleForEPI);

  const provisional = result.Records.filter(
    (record) =>
      record.ForecastQuality ===
      "LOW_DATA_FALLBACK"
  );

  const estimated = result.Records.filter(
    (record) =>
      record.ForecastQuality ===
      "ESTIMATED_HISTORY"
  );

  // ===================================================
  // GENERATE DEMAND BASELINE
  // ===================================================

  const annualDemandForecasts =
    await getAnnualPeakDemandForecast(
      result.ForecastStartDate,
      forecastYears
    );

  const demandLookup =
    buildDemandLookup(
      annualDemandForecasts
    );

  // ===================================================
  // PREPARE OUTPUT DIRECTORY
  // ===================================================

  fs.mkdirSync(
    OUTPUT_DIRECTORY,
    {
      recursive: true,
    }
  );

  const deliveryFile = path.join(
    OUTPUT_DIRECTORY,
    "ml_future_delivery_forecast.xlsx"
  );

  const consumptionFile = path.join(
    OUTPUT_DIRECTORY,
    "ml_future_consumption_forecast.xlsx"
  );

  // ===================================================
  // EXPORT DELIVERY
  // ===================================================

  writeWorkbook(
    deliveryFile,
    "DeliveryForecast",
    toExportRecords(delivery)
  );

  // ===================================================
  // EXPORT CONSUMPTION
  // ===================================================

  writeWorkbook(
    consumptionFile,
    "ConsumptionForecast",
    toExportRecords(consumption)
  );

  // ===================================================
  // CALCULATE ML-BASED REVENUE
  // ===================================================

  // Important:
  // mlRevenueForecastService reads the generated
  // consumption workbook, so it must run AFTER
  // that workbook has been written.

  const mlRevenueResult =
    await getMLRevenueForecast();

  const revenueLookup =
    buildRevenueLookup(
      mlRevenueResult.Records
    );

  // ===================================================
  // GENERATE EPI FORECAST RECORDS
  // ===================================================

  const epiRecords =
    toEPIForecastRecords(
      result.Records,
      revenueLookup,
      demandLookup
    );

  if (epiRecords.length === 0) {
    throw new Error(
      "No eligible annual consumption forecasts available for EPI."
    );
  }

  const revenueForecastRecords =
    epiRecords.filter(
      (record) =>
        typeof record.RevenueForecast === "number" &&
        Number.isFinite(record.RevenueForecast)
    ).length;

  const demandForecastRecords =
    epiRecords.filter(
      (record) =>
        typeof record.DemandForecastMW === "number" &&
        Number.isFinite(record.DemandForecastMW)
    ).length;

  const revenueUnmatchedRecords =
    epiRecords.length -
    revenueForecastRecords;

  const demandUnmatchedRecords =
    epiRecords.length -
    demandForecastRecords;

  writeWorkbook(
    EPI_FORECAST_OUTPUT,
    "Forecasts",
    epiRecords
  );

  // ===================================================
  // LOGGING
  // ===================================================

  console.log(
    "ML Annual Forecast Export Complete:",
    {
      ForecastYears:
        forecastYears,

      DeliveryRecords:
        delivery.length,

      ConsumptionRecords:
        consumption.length,

      RevenueForecastRecords:
        revenueForecastRecords,

      RevenueUnmatchedRecords:
        revenueUnmatchedRecords,

      DemandForecastRecords:
        demandForecastRecords,

      DemandUnmatchedRecords:
        demandUnmatchedRecords,

      RevenueWarnings:
        mlRevenueResult.Warnings,
    }
  );

  // ===================================================
  // RETURN RESULT
  // ===================================================

  return {
    ForecastYears:
      forecastYears,

    ForecastDays:
      result.ForecastDays,

    GeneratedAt:
      result.GeneratedAt,

    ForecastStartDate:
      result.ForecastStartDate,

    ForecastEndDate:
      result.ForecastEndDate,

    DeliveryRecords:
      delivery.length,

    ConsumptionRecords:
      consumption.length,

    ApprovedDeliveryRecords:
      approvedDelivery.length,

    ApprovedConsumptionRecords:
      approvedConsumption.length,

    ProvisionalRecords:
      provisional.length,

    EstimatedHistoryRecords:
      estimated.length,

    ExcludedLocations:
      result.ExcludedLocations.length,

    RevenueForecastRecords:
      revenueForecastRecords,

    RevenueUnmatchedRecords:
      revenueUnmatchedRecords,

    DemandForecastRecords:
      demandForecastRecords,

    DemandUnmatchedRecords:
      demandUnmatchedRecords,

    Files: {
      Delivery: deliveryFile,
      Consumption: consumptionFile,
      EPI: EPI_FORECAST_OUTPUT,
    },
  };
}