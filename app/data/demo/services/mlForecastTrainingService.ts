import {
  loadHistoricalConsumption,
} from "../loaders/historicalConsumptionLoader";

import {
  loadHistoricalEnergyDelivered,
} from "../loaders/historicalEnergyDeliveredLoader";

import {
  loadHierarchy,
} from "../loaders/hierarchyLoader";

import {
  loadMeters,
} from "../loaders/meterLoader";

export interface MLForecastTrainingRecord {
  Date: string;
  Province: string;
  Town: string;

  EnergyType: "DELIVERY" | "CONSUMPTION";

  EnergyKWh: number;
  EnergyMWh: number;

  DayOfWeek: number;
  Month: number;
  Year: number;

  Lag1DayKWh: number | null;
  Lag7DaysKWh: number | null;
  Lag30DaysKWh: number | null;

  Rolling7DayAverageKWh: number | null;
  Rolling30DayAverageKWh: number | null;

  TrainingEligible: boolean;
}

interface HierarchyRecord {
  TransformerID: string;
  FeederID: string;
  Province: string;
  Town: string;
}

type EnergyType = "DELIVERY" | "CONSUMPTION";

interface DailyEnergyRecord {
  Date: string;
  Province: string;
  Town: string;
  EnergyKWh: number;
}

function normalise(value: unknown): string {
  return String(value ?? "")
    .trim()
    .toLowerCase();
}

function numberValue(value: unknown): number | null {
  if (
    value === null ||
    value === undefined ||
    String(value).trim() === ""
  ) {
    return null;
  }

  const result = Number(value);

  return Number.isFinite(result) && result >= 0
    ? result
    : null;
}

function dateOnly(value: unknown): string {
  if (value instanceof Date) {
    return [
      value.getFullYear(),
      String(value.getMonth() + 1).padStart(2, "0"),
      String(value.getDate()).padStart(2, "0"),
    ].join("-");
  }

  return String(value ?? "").slice(0, 10);
}

function validDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const parsed = new Date(`${value}T00:00:00Z`);

  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
  );
}

function addDailyEnergy(
  dailyData: Map<string, DailyEnergyRecord>,
  date: string,
  province: string,
  town: string,
  energy: number
): void {
  const key = JSON.stringify([
    date,
    province,
    town,
  ]);

  const existing = dailyData.get(key);

  if (existing) {
    existing.EnergyKWh += energy;
  } else {
    dailyData.set(key, {
      Date: date,
      Province: province,
      Town: town,
      EnergyKWh: energy,
    });
  }
}

function previousDate(
  date: string,
  days: number
): string {
  const parsed = new Date(`${date}T00:00:00Z`);

  parsed.setUTCDate(
    parsed.getUTCDate() - days
  );

  return parsed.toISOString().slice(0, 10);
}

function buildTrainingRecords(
  dailyData: Map<string, DailyEnergyRecord>,
  energyType: EnergyType
): MLForecastTrainingRecord[] {
  const groups = new Map<
    string,
    DailyEnergyRecord[]
  >();

  for (const row of dailyData.values()) {
    const locationKey = JSON.stringify([
      row.Province,
      row.Town,
    ]);

    if (!groups.has(locationKey)) {
      groups.set(locationKey, []);
    }

    groups.get(locationKey)!.push(row);
  }

  const results: MLForecastTrainingRecord[] = [];

  for (const rows of groups.values()) {
    rows.sort((a, b) =>
      a.Date.localeCompare(b.Date)
    );

    const history = new Map<string, number>();

    for (const row of rows) {
      const currentDate = new Date(
        `${row.Date}T00:00:00Z`
      );

      const lag1 =
        history.get(previousDate(row.Date, 1)) ?? null;

      const lag7 =
        history.get(previousDate(row.Date, 7)) ?? null;

      const lag30 =
        history.get(previousDate(row.Date, 30)) ?? null;

      const rollingAverage = (
        days: number
      ): number | null => {
        let total = 0;

        for (let i = 1; i <= days; i++) {
          const value = history.get(
            previousDate(row.Date, i)
          );

          if (value === undefined) {
            return null;
          }

          total += value;
        }

        return total / days;
      };

      const rolling7 = rollingAverage(7);
      const rolling30 = rollingAverage(30);

      results.push({
        Date: row.Date,
        Province: row.Province,
        Town: row.Town,

        EnergyType: energyType,

        EnergyKWh: row.EnergyKWh,
        EnergyMWh: row.EnergyKWh / 1000,

        DayOfWeek: currentDate.getUTCDay(),
        Month: currentDate.getUTCMonth() + 1,
        Year: currentDate.getUTCFullYear(),

        Lag1DayKWh: lag1,
        Lag7DaysKWh: lag7,
        Lag30DaysKWh: lag30,

        Rolling7DayAverageKWh: rolling7,
        Rolling30DayAverageKWh: rolling30,

        TrainingEligible:
          lag1 !== null &&
          lag7 !== null &&
          lag30 !== null &&
          rolling7 !== null &&
          rolling30 !== null,
      });

      history.set(
        row.Date,
        row.EnergyKWh
      );
    }
  }

  return results;
}

export async function getMLConsumptionTrainingData(): Promise<
  MLForecastTrainingRecord[]
> {
  const [consumption, hierarchy] =
    await Promise.all([
      loadHistoricalConsumption(),
      loadHierarchy(),
    ]);

  const hierarchyMap = new Map<
    string,
    HierarchyRecord
  >();

  for (const row of hierarchy as HierarchyRecord[]) {
    const transformerID = normalise(
      row.TransformerID
    );

    if (!transformerID) {
      continue;
    }

    const existing = hierarchyMap.get(transformerID);

    if (
      existing &&
      (
        normalise(existing.Province) !==
          normalise(row.Province) ||
        normalise(existing.Town) !==
          normalise(row.Town)
      )
    ) {
      throw new Error(
        `Conflicting hierarchy geography for ${row.TransformerID}`
      );
    }

    hierarchyMap.set(transformerID, row);
  }

  const dailyData = new Map<
    string,
    DailyEnergyRecord
  >();

  for (const row of consumption) {
    const location = hierarchyMap.get(
      normalise(row.TransformerID)
    );

    if (!location) {
      continue;
    }

    const date = dateOnly(row.Date);
    const energy = numberValue(row.TotalKWh);

    if (
      !validDate(date) ||
      energy === null ||
      !location.Province ||
      !location.Town
    ) {
      continue;
    }

    addDailyEnergy(
      dailyData,
      date,
      location.Province,
      location.Town,
      energy
    );
  }

  return buildTrainingRecords(
    dailyData,
    "CONSUMPTION"
  );
}

export async function getMLDeliveryTrainingData(): Promise<
  MLForecastTrainingRecord[]
> {
  const [delivery, meters, hierarchy] =
    await Promise.all([
      loadHistoricalEnergyDelivered(),
      loadMeters(),
      loadHierarchy(),
    ]);

  const feederMap = new Map<
    string,
    {
      Province: string;
      Town: string;
      Ambiguous: boolean;
    }
  >();

  for (const row of hierarchy as HierarchyRecord[]) {
    const feederID = normalise(row.FeederID);

    if (
      !feederID ||
      !row.Province ||
      !row.Town
    ) {
      continue;
    }

    const existing = feederMap.get(feederID);

    if (!existing) {
      feederMap.set(feederID, {
        Province: row.Province,
        Town: row.Town,
        Ambiguous: false,
      });

      continue;
    }

    if (
      normalise(existing.Province) !==
        normalise(row.Province) ||
      normalise(existing.Town) !==
        normalise(row.Town)
    ) {
      existing.Ambiguous = true;
    }
  }

  const deliveryMeterMap = new Map<string, string>();

  const feederMeterCount = new Map<
    string,
    number
  >();

  for (const meter of meters) {
    if (
      normalise(meter.MeterType) !==
      "feeder delivery"
    ) {
      continue;
    }

    const meterID = normalise(meter.MeterID);
    const feederID = normalise(meter.FeederID);

    if (!meterID || !feederID) {
      continue;
    }

    if (deliveryMeterMap.has(meterID)) {
      throw new Error(
        `Duplicate delivery meter: ${meter.MeterID}`
      );
    }

    deliveryMeterMap.set(meterID, feederID);

    feederMeterCount.set(
      feederID,
      (feederMeterCount.get(feederID) ?? 0) + 1
    );
  }

  const dailyData = new Map<
    string,
    DailyEnergyRecord
  >();

  const seenReadings = new Set<string>();

  for (const row of delivery) {
    const meterID = normalise(row.MeterID);

    const feederID = deliveryMeterMap.get(
      meterID
    );

    if (!feederID) {
      continue;
    }

    const location = feederMap.get(feederID);

    if (!location || location.Ambiguous) {
      continue;
    }

    if (feederMeterCount.get(feederID) !== 1) {
      continue;
    }

    const date = dateOnly(
      row.ReadingDateTime
    );

    const energy = numberValue(
      row.EnergyDeliveredKWh
    );

    if (
      !validDate(date) ||
      energy === null
    ) {
      continue;
    }

    const readingKey = JSON.stringify([
      meterID,
      row.ReadingDateTime,
    ]);

    if (seenReadings.has(readingKey)) {
      continue;
    }

    seenReadings.add(readingKey);

    addDailyEnergy(
      dailyData,
      date,
      location.Province,
      location.Town,
      energy
    );
  }

  return buildTrainingRecords(
    dailyData,
    "DELIVERY"
  );
}

export async function getMLForecastTrainingData(): Promise<
  MLForecastTrainingRecord[]
> {
  const [delivery, consumption] =
    await Promise.all([
      getMLDeliveryTrainingData(),
      getMLConsumptionTrainingData(),
    ]);

  return [...delivery, ...consumption];
}