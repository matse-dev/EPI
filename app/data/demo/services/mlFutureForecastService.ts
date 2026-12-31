import "server-only";

import {
  getMLForecastTrainingData,
  type MLForecastTrainingRecord,
} from "./mlForecastTrainingService";

import {
  getMLTrainedForecastModels,
  type MLFuturePredictionFeatures,
  type MLTrainedForecastModel,
} from "./mlForecastModelService";

export type MLFutureEnergyType =
  | "DELIVERY"
  | "CONSUMPTION";

export type MLForecastQuality =
  | "OBSERVED_HISTORY"
  | "ESTIMATED_HISTORY"
  | "LOW_DATA_FALLBACK";

type ForecastModelName =
  | "Ridge Linear Regression"
  | "Random Forest Regression"
  | "Gradient Boosting Regression"
  | "XGBoost Regression"
  | "LightGBM Regression"
  | "SARIMA";

interface ModelSelection {
  EnergyType: MLFutureEnergyType;
  ModelName: ForecastModelName;
  ModelVersion: string;
  Approved: boolean;
}

export interface MLFutureForecastRecord {
  Date: string;

  ForecastYear: number;
  ForecastPeriodStart: string;
  ForecastPeriodEnd: string;

  Province: string;
  Town: string;
  EnergyType: MLFutureEnergyType;

  ForecastKWh: number;
  ForecastMWh: number;

  ForecastMethod: string;
  ForecastGeneratedAt: string;

  DataOrigin: "MODEL_FORECAST";

  ForecastQuality: MLForecastQuality;
  EstimatedHistoricalDays: number;
  ObservedHistoricalDays: number;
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

  ForecastYears: number;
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

interface PreparedHistory {
  LastHistoricalDate: string;
  History: Map<string, number>;

  Quality: MLForecastQuality;
  EstimatedDays: number;
  ObservedDays: number;
}

interface ForecastPeriod {
  ForecastYear: number;
  StartDate: string;
  EndDate: string;
  TotalKWh: number;
  Days: number;
}

const DEFAULT_FORECAST_YEARS = 1;
const MAX_FORECAST_YEARS = 5;

const REQUIRED_HISTORY_DAYS = 30;
const MIN_OBSERVED_DAYS = 5;

const FALLBACK_METHOD =
  "Provisional Sparse-History Median Baseline";

const DAY_MS = 86400000;

// =====================================================
// APPROVED MODEL CONFIGURATION
// =====================================================

// Initial approved configuration.
//
// This is a temporary, code-controlled configuration.
// It is NOT yet connected to administrator approval,
// model recommendations or a persistent approval store.

const MODEL_SELECTIONS: ModelSelection[] = [
  {
    EnergyType: "DELIVERY",
    ModelName: "Ridge Linear Regression",
    ModelVersion: "1.0.0",
    Approved: true,
  },
  {
    EnergyType: "CONSUMPTION",
    ModelName: "Ridge Linear Regression",
    ModelVersion: "1.0.0",
    Approved: true,
  },
];

// Only models with a connected future-prediction
// implementation can currently be activated.

const SUPPORTED_FORECAST_MODELS:
  ForecastModelName[] = [
    "Ridge Linear Regression",
  ];

function getApprovedModelSelection(
  energyType: MLFutureEnergyType
): ModelSelection {
  const selections = MODEL_SELECTIONS.filter(
    (selection) =>
      selection.EnergyType === energyType &&
      selection.Approved
  );

  if (selections.length !== 1) {
    throw new Error(
      `Exactly one approved model is required for ${energyType}.`
    );
  }

  const selection = selections[0];

  if (
    !SUPPORTED_FORECAST_MODELS.includes(
      selection.ModelName
    )
  ) {
    throw new Error(
      `Approved model ${selection.ModelName} is not yet supported for future forecasting.`
    );
  }

  return selection;
}

// =====================================================
// DATE UTILITIES
// =====================================================

function dateOnly(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function getToday(): string {
  const parts = new Intl.DateTimeFormat(
    "en-GB",
    {
      timeZone: "Africa/Johannesburg",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }
  ).formatToParts(new Date());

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
  value: string,
  days: number
): string {
  const date = parseDate(value);

  date.setUTCDate(
    date.getUTCDate() + days
  );

  return dateOnly(date);
}

function addYears(
  value: string,
  years: number
): string {
  const date = parseDate(value);

  const year =
    date.getUTCFullYear() + years;

  const month = date.getUTCMonth();
  const day = date.getUTCDate();

  const lastDay = new Date(
    Date.UTC(year, month + 1, 0)
  ).getUTCDate();

  return dateOnly(
    new Date(
      Date.UTC(
        year,
        month,
        Math.min(day, lastDay)
      )
    )
  );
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

// =====================================================
// FORECAST PERIODS
// =====================================================

function buildForecastPeriods(
  startDate: string,
  forecastYears: number
): ForecastPeriod[] {
  const periods: ForecastPeriod[] = [];

  for (
    let year = 1;
    year <= forecastYears;
    year++
  ) {
    const periodStart = addYears(
      startDate,
      year - 1
    );

    const periodEnd = addDays(
      addYears(startDate, year),
      -1
    );

    periods.push({
      ForecastYear: year,
      StartDate: periodStart,
      EndDate: periodEnd,
      TotalKWh: 0,
      Days: 0,
    });
  }

  return periods;
}

function findForecastPeriod(
  periods: ForecastPeriod[],
  date: string
): ForecastPeriod | undefined {
  return periods.find(
    (period) =>
      date >= period.StartDate &&
      date <= period.EndDate
  );
}

// =====================================================
// STATISTICS
// =====================================================

function median(
  values: number[]
): number {
  if (values.length === 0) {
    throw new Error(
      "No observed values available."
    );
  }

  const sorted = [...values].sort(
    (a, b) => a - b
  );

  const middle = Math.floor(
    sorted.length / 2
  );

  return sorted.length % 2 === 0
    ? (
        sorted[middle - 1] +
        sorted[middle]
      ) / 2
    : sorted[middle];
}

// =====================================================
// FORECAST FEATURES
// =====================================================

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
    Lag1DayKWh:
      getLag(history, date, 1),

    Lag7DaysKWh:
      getLag(history, date, 7),

    Lag30DaysKWh:
      getLag(history, date, 30),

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

  return valid
    ? features
    : null;
}

// =====================================================
// HISTORICAL DATA
// =====================================================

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

function getObservations(
  records: MLForecastTrainingRecord[],
  forecastStartDate: string
): Map<string, number> {
  const observations = new Map<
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

    observations.set(
      record.Date,
      record.EnergyKWh
    );
  }

  return observations;
}

// =====================================================
// PREPARE HISTORICAL WINDOW
// =====================================================

function prepareHistory(
  observations: Map<string, number>
): PreparedHistory {
  const dates = [
    ...observations.keys(),
  ].sort();

  if (
    dates.length < MIN_OBSERVED_DAYS
  ) {
    throw new Error(
      "Insufficient observed historical days."
    );
  }

  for (
    let index = dates.length - 1;
    index >= REQUIRED_HISTORY_DAYS - 1;
    index--
  ) {
    const endDate = dates[index];

    const history = new Map<
      string,
      number
    >();

    let complete = true;

    for (
      let offset =
        REQUIRED_HISTORY_DAYS - 1;
      offset >= 0;
      offset--
    ) {
      const date = addDays(
        endDate,
        -offset
      );

      const value =
        observations.get(date);

      if (value === undefined) {
        complete = false;
        break;
      }

      history.set(
        date,
        value
      );
    }

    if (complete) {
      return {
        LastHistoricalDate:
          endDate,

        History:
          history,

        Quality:
          "OBSERVED_HISTORY",

        EstimatedDays:
          0,

        ObservedDays:
          REQUIRED_HISTORY_DAYS,
      };
    }
  }

  const lastDate =
    dates[dates.length - 1];

  const windowStart = addDays(
    lastDate,
    -(REQUIRED_HISTORY_DAYS - 1)
  );

  const recentValues: number[] = [];

  for (
    let offset = 0;
    offset < REQUIRED_HISTORY_DAYS;
    offset++
  ) {
    const date = addDays(
      windowStart,
      offset
    );

    const value =
      observations.get(date);

    if (value !== undefined) {
      recentValues.push(value);
    }
  }

  if (
    recentValues.length <
    MIN_OBSERVED_DAYS
  ) {
    throw new Error(
      "Insufficient recent observations for controlled estimation."
    );
  }

  const estimatedValue =
    median(recentValues);

  const history = new Map<
    string,
    number
  >();

  let estimatedDays = 0;

  for (
    let offset = 0;
    offset < REQUIRED_HISTORY_DAYS;
    offset++
  ) {
    const date = addDays(
      windowStart,
      offset
    );

    const observed =
      observations.get(date);

    if (observed === undefined) {
      history.set(
        date,
        estimatedValue
      );

      estimatedDays++;
    } else {
      history.set(
        date,
        observed
      );
    }
  }

  return {
    LastHistoricalDate:
      lastDate,

    History:
      history,

    Quality:
      "ESTIMATED_HISTORY",

    EstimatedDays:
      estimatedDays,

    ObservedDays:
      REQUIRED_HISTORY_DAYS -
      estimatedDays,
  };
}

// =====================================================
// ANNUAL FORECAST RECORD
// =====================================================

function createAnnualRecord(
  location: LocationHistory,
  period: ForecastPeriod,
  method: string,
  quality: MLForecastQuality,
  observedDays: number,
  estimatedDays: number,
  generatedAt: string
): MLFutureForecastRecord {
  return {
    Date:
      period.StartDate,

    ForecastYear:
      period.ForecastYear,

    ForecastPeriodStart:
      period.StartDate,

    ForecastPeriodEnd:
      period.EndDate,

    Province:
      location.Province,

    Town:
      location.Town,

    EnergyType:
      location.EnergyType,

    ForecastKWh:
      round(
        period.TotalKWh,
        4
      ),

    ForecastMWh:
      round(
        period.TotalKWh / 1000,
        6
      ),

    ForecastMethod:
      method,

    ForecastGeneratedAt:
      generatedAt,

    DataOrigin:
      "MODEL_FORECAST",

    ForecastQuality:
      quality,

    EstimatedHistoricalDays:
      estimatedDays,

    ObservedHistoricalDays:
      observedDays,
  };
}

// =====================================================
// RECURSIVE MODEL FORECAST
// =====================================================

function forecastWithModel(
  location: LocationHistory,
  model: MLTrainedForecastModel,
  prepared: PreparedHistory,
  forecastStartDate: string,
  periods: ForecastPeriod[],
  generatedAt: string
): MLFutureForecastRecord[] {
  const history = new Map(
    prepared.History
  );

  const forecastEndDate =
    periods[periods.length - 1]
      .EndDate;

  const totalDays = daysBetween(
    prepared.LastHistoricalDate,
    forecastEndDate
  );

  for (
    let day = 1;
    day <= totalDays;
    day++
  ) {
    const forecastDate = addDays(
      prepared.LastHistoricalDate,
      day
    );

    const features = buildFeatures(
      history,
      forecastDate
    );

    if (!features) {
      throw new Error(
        `Missing forecast features on ${forecastDate}.`
      );
    }

    const forecastKWh =
      model.Predict(features);

    if (
      !Number.isFinite(forecastKWh) ||
      forecastKWh < 0
    ) {
      throw new Error(
        `Invalid model prediction on ${forecastDate}.`
      );
    }

    history.set(
      forecastDate,
      forecastKWh
    );

    if (
      forecastDate <
      forecastStartDate
    ) {
      continue;
    }

    const period =
      findForecastPeriod(
        periods,
        forecastDate
      );

    if (!period) {
      continue;
    }

    period.TotalKWh +=
      forecastKWh;

    period.Days++;
  }

  const method =
    `${model.ModelName} - Recursive Annual Forecast`;

  return periods.map(
    (period) =>
      createAnnualRecord(
        location,
        period,
        method,
        prepared.Quality,
        prepared.ObservedDays,
        prepared.EstimatedDays,
        generatedAt
      )
  );
}

// =====================================================
// SPARSE-HISTORY FALLBACK
// =====================================================

function forecastWithSparseHistory(
  location: LocationHistory,
  observations: Map<string, number>,
  periods: ForecastPeriod[],
  generatedAt: string
): MLFutureForecastRecord[] {
  const dates = [
    ...observations.keys(),
  ].sort();

  if (dates.length === 0) {
    throw new Error(
      "No observed historical data for fallback."
    );
  }

  const recentDates =
    dates.slice(-30);

  const values =
    recentDates.map(
      (date) =>
        observations.get(date)!
    );

  const baseline =
    median(values);

  for (const period of periods) {
    const days =
      daysBetween(
        period.StartDate,
        period.EndDate
      ) + 1;

    period.Days =
      days;

    period.TotalKWh =
      baseline * days;
  }

  return periods.map(
    (period) =>
      createAnnualRecord(
        location,
        period,
        FALLBACK_METHOD,
        "LOW_DATA_FALLBACK",
        recentDates.length,
        0,
        generatedAt
      )
  );
}

// =====================================================
// TRAIN APPROVED FORECAST MODELS
// =====================================================

async function getApprovedForecastModels(
  cutoffDate: string
): Promise<
  Map<MLFutureEnergyType, MLTrainedForecastModel>
> {
  const deliverySelection =
    getApprovedModelSelection("DELIVERY");

  const consumptionSelection =
    getApprovedModelSelection("CONSUMPTION");

  const trainedModels =
    await getMLTrainedForecastModels(
      cutoffDate
    );

  const modelMap = new Map<
    MLFutureEnergyType,
    MLTrainedForecastModel
  >();

  for (const selection of [
    deliverySelection,
    consumptionSelection,
  ]) {
    const matching = trainedModels.filter(
      (model) =>
        model.EnergyType ===
          selection.EnergyType &&
        model.ModelName ===
          selection.ModelName &&
        model.ModelVersion ===
          selection.ModelVersion
    );

    if (matching.length !== 1) {
      throw new Error(
        `Approved model unavailable: ${selection.ModelName} / ${selection.EnergyType} / ${selection.ModelVersion}`
      );
    }

    modelMap.set(
      selection.EnergyType,
      matching[0]
    );
  }

  return modelMap;
}

// =====================================================
// MAIN FORECAST GENERATOR
// =====================================================

export async function generateMLFutureForecasts(
  forecastYears =
    DEFAULT_FORECAST_YEARS
): Promise<MLFutureForecastResult> {
  if (
    !Number.isInteger(forecastYears) ||
    forecastYears < 1 ||
    forecastYears >
      MAX_FORECAST_YEARS
  ) {
    throw new Error(
      "Forecast years must be between 1 and 5."
    );
  }

  const forecastStartDate =
    getToday();

  const periods =
    buildForecastPeriods(
      forecastStartDate,
      forecastYears
    );

  const forecastEndDate =
    periods[
      periods.length - 1
    ].EndDate;

  const forecastDays =
    daysBetween(
      forecastStartDate,
      forecastEndDate
    ) + 1;

  const generatedAt =
    new Date().toISOString();

  const trainingData =
    await getMLForecastTrainingData();

  const locations =
    groupHistory(trainingData);

  if (locations.length === 0) {
    throw new Error(
      "No historical energy data available."
    );
  }

  const modelMap =
    await getApprovedForecastModels(
      forecastStartDate
    );

  const forecasts:
    MLFutureForecastRecord[] = [];

  const excludedLocations:
    MLForecastExcludedLocation[] = [];

  for (const location of locations) {
    const model =
      modelMap.get(
        location.EnergyType
      );

    if (!model) {
      throw new Error(
        `No approved trained model for ${location.EnergyType}.`
      );
    }

    const observations =
      getObservations(
        location.Records,
        forecastStartDate
      );

    const locationPeriods =
      buildForecastPeriods(
        forecastStartDate,
        forecastYears
      );

    try {
      let records:
        MLFutureForecastRecord[];

      try {
        const prepared =
          prepareHistory(
            observations
          );

        records =
          forecastWithModel(
            location,
            model,
            prepared,
            forecastStartDate,
            locationPeriods,
            generatedAt
          );
      } catch (modelError) {
        const reason =
          modelError instanceof Error
            ? modelError.message
            : "";

        const sparseHistory =
          reason.includes(
            "Insufficient observed"
          ) ||
          reason.includes(
            "Insufficient recent"
          );

        if (!sparseHistory) {
          throw modelError;
        }

        records =
          forecastWithSparseHistory(
            location,
            observations,
            locationPeriods,
            generatedAt
          );
      }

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

  if (forecasts.length === 0) {
    throw new Error(
      "No future forecasts could be generated."
    );
  }

  forecasts.sort(
    (a, b) =>
      a.ForecastYear -
        b.ForecastYear ||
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

  const deliveryRecords =
    forecasts.filter(
      (record) =>
        record.EnergyType ===
        "DELIVERY"
    ).length;

  const consumptionRecords =
    forecasts.filter(
      (record) =>
        record.EnergyType ===
        "CONSUMPTION"
    ).length;

  console.log(
    "ML Annual Forecast:",
    {
      ForecastYears:
        forecastYears,

      ForecastStartDate:
        forecastStartDate,

      ForecastEndDate:
        forecastEndDate,

      ApprovedModels:
        MODEL_SELECTIONS.filter(
          (selection) =>
            selection.Approved
        ),

      DeliveryRecords:
        deliveryRecords,

      ConsumptionRecords:
        consumptionRecords,

      ExcludedLocations:
        excludedLocations.length,
    }
  );

  return {
    GeneratedAt:
      generatedAt,

    ForecastStartDate:
      forecastStartDate,

    ForecastEndDate:
      forecastEndDate,

    ForecastYears:
      forecastYears,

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