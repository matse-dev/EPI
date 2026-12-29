import "server-only";

import * as XLSX from "xlsx";
import fs from "fs";
import path from "path";

import ForecastKPIClient from "./ForecastKPIClient";

const OUTPUT_DIRECTORY =
  "C:\\Users\\matse\\OneDrive\\Monamodi_AI_Projects\\DemoDS\\MLOutputs";

interface MLForecastRecord {
  ForecastYear: number;
  ForecastPeriodStart: string;
  ForecastPeriodEnd: string;
  EnergyType: string;
  ForecastMWh: number;
  ForecastQuality: string;
}

interface MLModelMetric {
  EnergyType: string;
  ModelName: string;
  Dataset: string;
  WAPE: number | null;
  Records: number;
}

interface AnnualForecastTotal {
  ForecastYear: number;
  PeriodStart: string;
  PeriodEnd: string;
  DeliveredMWh: number;
  ConsumedMWh: number;
}

function readWorkbook<T>(
  fileName: string,
  sheetName: string
): T[] {
  const filePath = path.join(
    OUTPUT_DIRECTORY,
    fileName
  );

  if (!fs.existsSync(filePath)) {
    console.warn(
      `ML file not found: ${filePath}`
    );

    return [];
  }

  const workbook = XLSX.read(
    fs.readFileSync(filePath),
    {
      type: "buffer",
    }
  );

  const worksheet =
    workbook.Sheets[sheetName];

  if (!worksheet) {
    console.warn(
      `Worksheet ${sheetName} not found in ${fileName}`
    );

    return [];
  }

  return XLSX.utils.sheet_to_json<T>(
    worksheet,
    {
      defval: null,
    }
  );
}

function isApprovedForecast(
  record: MLForecastRecord
): boolean {
  return (
    record.ForecastQuality ===
    "OBSERVED_HISTORY"
  );
}

function getAnnualForecastTotals():
  AnnualForecastTotal[] {
  const delivery = readWorkbook<MLForecastRecord>(
    "ml_future_delivery_forecast.xlsx",
    "DeliveryForecast"
  );

  const consumption = readWorkbook<MLForecastRecord>(
    "ml_future_consumption_forecast.xlsx",
    "ConsumptionForecast"
  );

  const annual = new Map<
    number,
    AnnualForecastTotal
  >();

  function addRecords(
    records: MLForecastRecord[],
    energyType: "DELIVERY" | "CONSUMPTION"
  ) {
    for (const record of records) {
      if (
        record.EnergyType !== energyType ||
        !isApprovedForecast(record)
      ) {
        continue;
      }

      const year = Number(
        record.ForecastYear
      );

      const value = Number(
        record.ForecastMWh
      );

      if (
        !Number.isInteger(year) ||
        year < 1 ||
        year > 5 ||
        !Number.isFinite(value) ||
        value < 0
      ) {
        continue;
      }

      if (!annual.has(year)) {
        annual.set(year, {
          ForecastYear: year,

          PeriodStart:
            record.ForecastPeriodStart,

          PeriodEnd:
            record.ForecastPeriodEnd,

          DeliveredMWh: 0,
          ConsumedMWh: 0,
        });
      }

      const group = annual.get(year)!;

      if (energyType === "DELIVERY") {
        group.DeliveredMWh += value;
      } else {
        group.ConsumedMWh += value;
      }
    }
  }

  addRecords(
    delivery,
    "DELIVERY"
  );

  addRecords(
    consumption,
    "CONSUMPTION"
  );

  return [...annual.values()].sort(
    (a, b) =>
      a.ForecastYear -
      b.ForecastYear
  );
}

function getMLValidationAccuracy():
  number | null {
  const metrics = readWorkbook<MLModelMetric>(
    "ml_model_metrics.xlsx",
    "ModelMetrics"
  );

  const delivery = metrics.find(
    (record) =>
      record.EnergyType === "DELIVERY" &&
      record.Dataset === "VALIDATION" &&
      record.ModelName ===
        "Ridge Linear Regression"
  );

  if (
    !delivery ||
    Number(delivery.Records) <= 0 ||
    delivery.WAPE === null ||
    delivery.WAPE === undefined
  ) {
    return null;
  }

  const wape = Number(
    delivery.WAPE
  );

  if (
    !Number.isFinite(wape) ||
    wape < 0
  ) {
    return null;
  }

  return Math.max(
    0,
    100 - wape
  );
}

export default async function ForecastKPICards() {
  const annualForecasts =
    getAnnualForecastTotals();

  const initialDelivered =
    annualForecasts.reduce(
      (sum, row) =>
        sum + row.DeliveredMWh,
      0
    );

  const initialConsumed =
    annualForecasts.reduce(
      (sum, row) =>
        sum + row.ConsumedMWh,
      0
    );

  const accuracy =
    getMLValidationAccuracy();

  return (
    <ForecastKPIClient
      initialDelivered={initialDelivered}
      initialConsumed={initialConsumed}
      initialRevenue={0}
      accuracy={accuracy}
    />
  );
}