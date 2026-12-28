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

const MAX_FORECAST_MONTHS = 12;
const DAY_MS = 86400000;

export interface MLForecastExportResult {
  ForecastMonths: number;
  ForecastDays: number;
  GeneratedAt: string;

  ForecastStartDate: string | null;
  ForecastEndDate: string | null;

  DeliveryRecords: number;
  ConsumptionRecords: number;

  Files: {
    Delivery: string;
    Consumption: string;
    EPI: string;
  };
}

function parseDate(value: string): Date {
  const date = new Date(`${value}T00:00:00Z`);

  if (
    !Number.isFinite(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    throw new Error(`Invalid date: ${value}`);
  }

  return date;
}

function formatDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function addCalendarMonths(
  date: Date,
  months: number
): Date {
  const result = new Date(date);

  const originalDay = result.getUTCDate();

  result.setUTCDate(1);

  result.setUTCMonth(
    result.getUTCMonth() + months
  );

  const lastDay = new Date(
    Date.UTC(
      result.getUTCFullYear(),
      result.getUTCMonth() + 1,
      0
    )
  ).getUTCDate();

  result.setUTCDate(
    Math.min(originalDay, lastDay)
  );

  return result;
}

function calculateForecastDays(
  forecastStartDate: string,
  months: number
): number {
  const start = parseDate(forecastStartDate);

  const endExclusive = addCalendarMonths(
    start,
    months
  );

  return Math.round(
    (endExclusive.getTime() - start.getTime()) /
      DAY_MS
  );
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
    });

    fs.writeFileSync(filePath, buffer);

    console.log("Excel forecast exported:", {
      filePath,
      records: records.length,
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
    Province: record.Province,
    Town: record.Town,
    EnergyType: record.EnergyType,

    ForecastKWh: record.ForecastKWh,
    ForecastMWh: record.ForecastMWh,

    ForecastMethod: record.ForecastMethod,

    ForecastGeneratedAt:
      record.ForecastGeneratedAt,

    DataOrigin: record.DataOrigin,
  }));
}

function toEPIForecastRecords(
  records: MLFutureForecastRecord[]
): Record<string, unknown>[] {
  return records
    .filter(
      (record) =>
        record.EnergyType === "CONSUMPTION"
    )
    .map((record) => ({
      ForecastDate: record.Date,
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
  forecastMonths: number
): Promise<MLForecastExportResult> {
  if (
    !Number.isInteger(forecastMonths) ||
    forecastMonths < 1 ||
    forecastMonths > MAX_FORECAST_MONTHS
  ) {
    throw new Error(
      "Forecast months must be between 1 and 12."
    );
  }

  // Obtain the forecast start date from the
  // existing forecasting service.
  // This date is based on Africa/Johannesburg.
  const initial =
    await generateMLFutureForecasts(1);

  if (!initial.ForecastStartDate) {
    throw new Error(
      "Unable to determine forecast start date."
    );
  }

  const forecastStartDate =
    initial.ForecastStartDate;

  // Calculate calendar months from the
  // actual forecast generation date.
  const forecastDays = calculateForecastDays(
    forecastStartDate,
    forecastMonths
  );

  if (
    forecastDays < 1 ||
    forecastDays > 366
  ) {
    throw new Error(
      "Forecast horizon must be between 1 and 366 days."
    );
  }

  // Generate the requested future period.
  const result =
    await generateMLFutureForecasts(
      forecastDays
    );

  if (
    !result.ForecastStartDate ||
    !result.ForecastEndDate ||
    result.Records.length === 0
  ) {
    throw new Error(
      "Future forecast generation returned no records."
    );
  }

  // Ensure the generation date did not change
  // between the initial and final forecast calls.
  if (
    result.ForecastStartDate !== forecastStartDate
  ) {
    throw new Error(
      "Forecast generation date changed during processing. Please retry."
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

  fs.mkdirSync(
    OUTPUT_DIRECTORY,
    { recursive: true }
  );

  const deliveryFile = path.join(
    OUTPUT_DIRECTORY,
    "ml_future_delivery_forecast.xlsx"
  );

  const consumptionFile = path.join(
    OUTPUT_DIRECTORY,
    "ml_future_consumption_forecast.xlsx"
  );

  // Export delivery forecasts separately.
  writeWorkbook(
    deliveryFile,
    "DeliveryForecast",
    toExportRecords(delivery)
  );

  // Export consumption forecasts separately.
  writeWorkbook(
    consumptionFile,
    "ConsumptionForecast",
    toExportRecords(consumption)
  );

  // Preserve the existing EPI workbook structure.
  writeWorkbook(
    EPI_FORECAST_OUTPUT,
    "Forecasts",
    toEPIForecastRecords(result.Records)
  );

  console.log("ML Future Forecast Export Complete:", {
    ForecastMonths: forecastMonths,
    ForecastDays: forecastDays,
    ForecastStartDate:
      result.ForecastStartDate,
    ForecastEndDate:
      result.ForecastEndDate,
    DeliveryRecords: delivery.length,
    ConsumptionRecords: consumption.length,
  });

  return {
    ForecastMonths: forecastMonths,
    ForecastDays: forecastDays,

    GeneratedAt: result.GeneratedAt,

    ForecastStartDate:
      result.ForecastStartDate,

    ForecastEndDate:
      result.ForecastEndDate,

    DeliveryRecords:
      delivery.length,

    ConsumptionRecords:
      consumption.length,

    Files: {
      Delivery: deliveryFile,
      Consumption: consumptionFile,
      EPI: EPI_FORECAST_OUTPUT,
    },
  };
}