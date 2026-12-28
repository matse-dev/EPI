import "server-only";

import {
  getMLForecastTrainingData,
  MLForecastTrainingRecord,
} from "./mlForecastTrainingService";

import {
  getMLTrainedForecastModels,
  MLFuturePredictionFeatures,
  MLTrainedForecastModel,
} from "./mlForecastModelService";

export type MLFutureEnergyType =
  | "DELIVERY"
  | "CONSUMPTION";

export interface MLFutureForecastRecord {
  Date: string;
  Province: string;
  Town: string;
  EnergyType: MLFutureEnergyType;

  ForecastKWh: number;
  ForecastMWh: number;

  ForecastMethod: string;
  ForecastGeneratedAt: string;

  DataOrigin: "MODEL_FORECAST";
}

export interface MLForecastExcludedLocation {
  Province: string;
  Town: string;
  EnergyType: MLFutureEnergyType;
  Reason: string;
}

export interface MLFutureForecastResult {
  GeneratedAt: string;

  ForecastStartDate: string | null;
  ForecastEndDate: string | null;

  ForecastDays: number;
  TotalForecastRecords: number;

  DeliveryRecords: number;
  ConsumptionRecords: number;

  ExcludedLocations: MLForecastExcludedLocation[];

  Records: MLFutureForecastRecord[];
}

interface LocationHistory {
  Province: string;
  Town: string;
  EnergyType: MLFutureEnergyType;
  Records: MLForecastTrainingRecord[];
}

interface ValidHistoricalSequence {
  StartDate: string;
  EndDate: string;
  History: Map<string, number>;
}

const DEFAULT_FORECAST_DAYS = 30;
const MAX_FORECAST_DAYS = 366;

const FORECAST_METHOD =
  "Ridge Linear Regression - Recursive Forecast";

const DAY_MS = 86400000;

function dateOnly(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function getToday(): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Johannesburg",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = Object.fromEntries(
    parts.map((part) => [
      part.type,
      part.value,
    ])
  );

  return `${values.year}-${values.month}-${values.day}`;
}

function parseDate(value: string): Date {
  const date = new Date(
    `${value}T00:00:00Z`
  );

  if (
    !Number.isFinite(date.getTime()) ||
    dateOnly(date) !== value
  ) {
    throw new Error(
      `Invalid date: ${value}`
    );
  }

  return date;
}

function addDays(
  date: string,
  days: number
): string {
  const result = parseDate(date);

  result.setUTCDate(
    result.getUTCDate() + days
  );

  return dateOnly(result);
}

function daysBetween(
  start: string,
  end: string
): number {
  return Math.round(
    (
      parseDate(end).getTime() -
      parseDate(start).getTime()
    ) / DAY_MS
  );
}

function round(
  value: number,
  decimals = 4
): number {
  return Number(
    value.toFixed(decimals)
  );
}

function getLag(
  history: Map<string, number>,
  date: string,
  days: number
): number | null {
  return history.get(
    addDays(date, -days)
  ) ?? null;
}

function getRollingAverage(
  history: Map<string, number>,
  date: string,
  days: number
): number | null {
  let total = 0;

  for (
    let day = 1;
    day <= days;
    day++
  ) {
    const value = getLag(
      history,
      date,
      day
    );

    if (value === null) {
      return null;
    }

    total += value;
  }

  return total / days;
}

function buildFeatures(
  history: Map<string, number>,
  date: string
): MLFuturePredictionFeatures | null {
  const features: MLFuturePredictionFeatures = {
    Lag1DayKWh: getLag(
      history,
      date,
      1
    ),

    Lag7DaysKWh: getLag(
      history,
      date,
      7
    ),

    Lag30DaysKWh: getLag(
      history,
      date,
      30
    ),

    Rolling7DayAverageKWh:
      getRollingAverage(
        history,
        date,
        7
      ),

    Rolling30DayAverageKWh:
      getRollingAverage(
        history,
        date,
        30
      ),
  };

  const valid = Object.values(
    features
  ).every(
    (value) =>
      typeof value === "number" &&
      Number.isFinite(value) &&
      value >= 0
  );

  return valid ? features : null;
}

function groupHistory(
  records: MLForecastTrainingRecord[]
): LocationHistory[] {
  const groups = new Map<
    string,
    LocationHistory
  >();

  for (const record of records) {
    if (
      !record.Province ||
      !record.Town ||
      !Number.isFinite(record.EnergyKWh) ||
      record.EnergyKWh < 0
    ) {
      continue;
    }

    const key = JSON.stringify([
      record.EnergyType,
      record.Province,
      record.Town,
    ]);

    if (!groups.has(key)) {
      groups.set(key, {
        Province: record.Province,
        Town: record.Town,
        EnergyType: record.EnergyType,
        Records: [],
      });
    }

    groups.get(key)!.Records.push(
      record
    );
  }

  return [...groups.values()];
}

// Find the latest valid consecutive 30-day
// historical sequence for a location.
//
// Missing calendar dates are never invented.
// Existing historical values are never changed.
function findLatestValidSequence(
  records: MLForecastTrainingRecord[],
  forecastStartDate: string
): ValidHistoricalSequence | null {
  const history = new Map<
    string,
    number
  >();

  for (const record of records) {
    if (
      record.Date >= forecastStartDate ||
      !Number.isFinite(record.EnergyKWh) ||
      record.EnergyKWh < 0
    ) {
      continue;
    }

    history.set(
      record.Date,
      record.EnergyKWh
    );
  }

  const dates = [...history.keys()].sort();

  if (dates.length < 30) {
    return null;
  }

  // Search backwards to find the most recent
  // date with 29 preceding consecutive dates.
  for (
    let index = dates.length - 1;
    index >= 29;
    index--
  ) {
    const endDate = dates[index];

    let consecutive = true;

    for (
      let offset = 1;
      offset < 30;
      offset++
    ) {
      const requiredDate = addDays(
        endDate,
        -offset
      );

      if (!history.has(requiredDate)) {
        consecutive = false;
        break;
      }
    }

    if (!consecutive) {
      continue;
    }

    const startDate = addDays(
      endDate,
      -29
    );

    const sequence = new Map<
      string,
      number
    >();

    for (
      let offset = 0;
      offset < 30;
      offset++
    ) {
      const date = addDays(
        startDate,
        offset
      );

      sequence.set(
        date,
        history.get(date)!
      );
    }

    return {
      StartDate: startDate,
      EndDate: endDate,
      History: sequence,
    };
  }

  return null;
}

function forecastLocation(
  location: LocationHistory,
  model: MLTrainedForecastModel,
  forecastStartDate: string,
  forecastDays: number,
  generatedAt: string
): MLFutureForecastRecord[] {
  const sequence =
    findLatestValidSequence(
      location.Records,
      forecastStartDate
    );

  if (!sequence) {
    throw new Error(
      "No valid consecutive 30-day historical sequence."
    );
  }

  const history = new Map(
    sequence.History
  );

  const lastHistoricalDate =
    sequence.EndDate;

  const forecastEndDate = addDays(
    forecastStartDate,
    forecastDays - 1
  );

  const totalDays = daysBetween(
    lastHistoricalDate,
    forecastEndDate
  );

  if (totalDays < forecastDays) {
    throw new Error(
      "Historical sequence overlaps the forecast period."
    );
  }

  const results:
    MLFutureForecastRecord[] = [];

  for (
    let day = 1;
    day <= totalDays;
    day++
  ) {
    const forecastDate = addDays(
      lastHistoricalDate,
      day
    );

    const features = buildFeatures(
      history,
      forecastDate
    );

    if (!features) {
      throw new Error(
        `Missing lag features on ${forecastDate}.`
      );
    }

    const forecastKWh =
      model.Predict(features);

    if (
      !Number.isFinite(forecastKWh) ||
      forecastKWh < 0
    ) {
      throw new Error(
        `Invalid prediction on ${forecastDate}.`
      );
    }

    // Recursive predictions are kept in memory.
    // Original historical readings remain unchanged.
    history.set(
      forecastDate,
      forecastKWh
    );

    // Forecast the gap internally.
    // Only export the requested future dates.
    if (
      forecastDate < forecastStartDate
    ) {
      continue;
    }

    results.push({
      Date: forecastDate,

      Province:
        location.Province,

      Town:
        location.Town,

      EnergyType:
        location.EnergyType,

      ForecastKWh:
        round(forecastKWh, 4),

      ForecastMWh:
        round(
          forecastKWh / 1000,
          6
        ),

      ForecastMethod:
        FORECAST_METHOD,

      ForecastGeneratedAt:
        generatedAt,

      DataOrigin:
        "MODEL_FORECAST",
    });
  }

  if (
    results.length !== forecastDays
  ) {
    throw new Error(
      `Incomplete forecast. Expected ` +
      `${forecastDays} days, generated ` +
      `${results.length}.`
    );
  }

  return results;
}

export async function generateMLFutureForecasts(
  forecastDays = DEFAULT_FORECAST_DAYS
): Promise<MLFutureForecastResult> {
  if (
    !Number.isInteger(forecastDays) ||
    forecastDays < 1 ||
    forecastDays > MAX_FORECAST_DAYS
  ) {
    throw new Error(
      `Forecast days must be between 1 and ${MAX_FORECAST_DAYS}.`
    );
  }

  const forecastStartDate =
    getToday();

  const generatedAt =
    new Date().toISOString();

  const trainingData =
    await getMLForecastTrainingData();

  const locations =
    groupHistory(trainingData);

  if (
    locations.length === 0
  ) {
    throw new Error(
      "No historical energy data available."
    );
  }

  const trainedModels =
    await getMLTrainedForecastModels(
      forecastStartDate
    );

  const modelMap = new Map<
    MLFutureEnergyType,
    MLTrainedForecastModel
  >();

  for (const model of trainedModels) {
    modelMap.set(
      model.EnergyType,
      model
    );
  }

  const forecasts:
    MLFutureForecastRecord[] = [];

  const excludedLocations:
    MLForecastExcludedLocation[] = [];

  for (const location of locations) {
    const model = modelMap.get(
      location.EnergyType
    );

    if (!model) {
      throw new Error(
        `No trained model for ${location.EnergyType}.`
      );
    }

    try {
      const records =
        forecastLocation(
          location,
          model,
          forecastStartDate,
          forecastDays,
          generatedAt
        );

      forecasts.push(
        ...records
      );
    } catch (error) {
      excludedLocations.push({
        Province:
          location.Province,

        Town:
          location.Town,

        EnergyType:
          location.EnergyType,

        Reason:
          error instanceof Error
            ? error.message
            : "Forecast generation failed.",
      });
    }
  }

  if (
    forecasts.length === 0
  ) {
    console.error(
      "Excluded forecast locations:",
      excludedLocations
    );

    throw new Error(
      "No locations have sufficient historical data " +
      "for Ridge Regression forecasting."
    );
  }

  forecasts.sort(
    (a, b) =>
      a.Date.localeCompare(b.Date) ||
      a.EnergyType.localeCompare(
        b.EnergyType
      ) ||
      a.Province.localeCompare(
        b.Province
      ) ||
      a.Town.localeCompare(
        b.Town
      )
  );

  const dates =
    forecasts.map(
      (row) => row.Date
    );

  const deliveryRecords =
    forecasts.filter(
      (row) =>
        row.EnergyType ===
        "DELIVERY"
    ).length;

  const consumptionRecords =
    forecasts.filter(
      (row) =>
        row.EnergyType ===
        "CONSUMPTION"
    ).length;

  console.log(
    "Ridge Regression Forecast:",
    {
      ForecastStartDate:
        dates[0],

      ForecastEndDate:
        dates[dates.length - 1],

      DeliveryRecords:
        deliveryRecords,

      ConsumptionRecords:
        consumptionRecords,

      ExcludedLocations:
        excludedLocations.length,
    }
  );

  if (
    excludedLocations.length > 0
  ) {
    console.warn(
      "Locations excluded from ML forecasting:",
      excludedLocations
    );
  }

  return {
    GeneratedAt:
      generatedAt,

    ForecastStartDate:
      dates[0] ?? null,

    ForecastEndDate:
      dates[dates.length - 1] ?? null,

    ForecastDays:
      forecastDays,

    TotalForecastRecords:
      forecasts.length,

    DeliveryRecords:
      deliveryRecords,

    ConsumptionRecords:
      consumptionRecords,

    ExcludedLocations:
      excludedLocations,

    Records:
      forecasts,
  };
}