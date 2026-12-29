import "server-only";

import * as XLSX from "xlsx";
import fs from "fs";
import path from "path";

import {
  generateMLFutureForecasts,
  MLFutureForecastRecord,
} from "./mlFutureForecastService";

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

  Files: {
    Delivery: string;
    Consumption: string;
    EPI: string;
  };
}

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

  try {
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
  } catch (error) {
    console.error("Excel export error:", {
      filePath,
      records: records.length,
      error,
    });

    throw error;
  }
}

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

    ForecastQuality:
      record.ForecastQuality,

    ObservedHistoricalDays:
      record.ObservedHistoricalDays,

    EstimatedHistoricalDays:
      record.EstimatedHistoricalDays,

    ApprovalStatus:
      record.ForecastQuality ===
      "LOW_DATA_FALLBACK"
        ? "PROVISIONAL"
        : record.ForecastQuality ===
          "ESTIMATED_HISTORY"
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
  return (
    record.ForecastQuality ===
    "OBSERVED_HISTORY"
  );
}

function toEPIForecastRecords(
  records: MLFutureForecastRecord[]
): Record<string, unknown>[] {
  return records
    .filter(
      (record) =>
        record.EnergyType === "CONSUMPTION" &&
        isEligibleForEPI(record)
    )
    .map((record) => ({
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

      DemandForecastMW: null,
      RevenueForecast: null,
      CustomerGrowthForecast: null,
      ConfidenceScore: null,

      ForecastRisk: "",
      PrimaryDriver: "",
      Recommendation: "",
    }));
}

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

  // Generate annual ML forecasts using the
  // existing trained Ridge Regression models.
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

  const approvedDelivery = delivery.filter(
    isEligibleForEPI
  );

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
  // DELIVERY FORECAST OUTPUT
  // ===================================================

  writeWorkbook(
    deliveryFile,
    "DeliveryForecast",
    toExportRecords(delivery)
  );

  // ===================================================
  // CONSUMPTION FORECAST OUTPUT
  // ===================================================

  writeWorkbook(
    consumptionFile,
    "ConsumptionForecast",
    toExportRecords(consumption)
  );

  // ===================================================
  // EPI FORECAST OUTPUT
  // ===================================================

  const epiRecords =
    toEPIForecastRecords(result.Records);

  if (epiRecords.length === 0) {
    throw new Error(
      "No eligible annual consumption forecasts available for EPI."
    );
  }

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

      ForecastDays:
        result.ForecastDays,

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

    Files: {
      Delivery: deliveryFile,
      Consumption: consumptionFile,
      EPI: EPI_FORECAST_OUTPUT,
    },
  };
}