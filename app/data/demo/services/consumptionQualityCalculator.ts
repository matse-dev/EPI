import type { ConsumptionRecord } from "../loaders/consumptionLoader";

export interface ConsumptionQualityFilters {
  regions: string[];
  towns?: string[];
  customerIDs?: string[];
  meterIDs?: string[];
  fromDate?: string;
  toDate?: string;
}

export interface ConsumptionQualitySummary {
  totalRecords: number;
  uniqueCustomers: number;
  uniqueMeters: number;

  validEnergyRecords: number;
  invalidEnergyRecords: number;

  missingCustomerIDs: number;
  missingMeterIDs: number;

  duplicateReadingIDs: number;
  duplicateMeterIntervals: number;

  readingTypes: Record<string, number>;
  validationStatuses: Record<string, number>;

  dateRange: {
    firstReading: string | null;
    lastReading: string | null;
  };
}

function matches(
  selected: string[] | undefined,
  value: string
): boolean {
  return (
    !selected ||
    selected.length === 0 ||
    selected.includes(value)
  );
}

function countValues(
  values: string[]
): Record<string, number> {
  const result: Record<string, number> = {};

  for (const value of values) {
    const key = value?.trim() || "Not Specified";
    result[key] = (result[key] ?? 0) + 1;
  }

  return result;
}

export function calculateConsumptionQuality(
  records: ConsumptionRecord[],
  filters: ConsumptionQualityFilters
): ConsumptionQualitySummary {
  const filtered = records.filter((row) => {
    if (!matches(filters.regions, row.Province)) {
      return false;
    }

    if (!matches(filters.towns, row.Town)) {
      return false;
    }

    if (!matches(filters.customerIDs, row.CustomerID)) {
      return false;
    }

    if (!matches(filters.meterIDs, row.MeterID)) {
      return false;
    }

    const readingDate = row.ReadingDateTime.slice(0, 10);

    if (
      filters.fromDate &&
      readingDate < filters.fromDate
    ) {
      return false;
    }

    if (
      filters.toDate &&
      readingDate > filters.toDate
    ) {
      return false;
    }

    return true;
  });

  const uniqueCustomers = new Set(
    filtered.map((row) => row.CustomerID).filter(Boolean)
  );

  const uniqueMeters = new Set(
    filtered.map((row) => row.MeterID).filter(Boolean)
  );

  const validEnergyRecords = filtered.filter(
    (row) =>
      Number.isFinite(row.kWh) &&
      row.kWh >= 0
  ).length;

  const missingCustomerIDs = filtered.filter(
    (row) => !row.CustomerID
  ).length;

  const missingMeterIDs = filtered.filter(
    (row) => !row.MeterID
  ).length;

  const readingIDCounts = new Map<string, number>();
  const meterIntervalCounts = new Map<string, number>();

  for (const row of filtered) {
    if (row.ReadingID) {
      readingIDCounts.set(
        row.ReadingID,
        (readingIDCounts.get(row.ReadingID) ?? 0) + 1
      );
    }

    if (row.MeterID && row.ReadingDateTime) {
      const key = `${row.MeterID}|${row.ReadingDateTime}`;

      meterIntervalCounts.set(
        key,
        (meterIntervalCounts.get(key) ?? 0) + 1
      );
    }
  }

  const duplicateReadingIDs = [
    ...readingIDCounts.values(),
  ].reduce(
    (sum, count) => sum + Math.max(0, count - 1),
    0
  );

  const duplicateMeterIntervals = [
    ...meterIntervalCounts.values(),
  ].reduce(
    (sum, count) => sum + Math.max(0, count - 1),
    0
  );

  const timestamps = filtered
    .map((row) => row.ReadingDateTime)
    .filter(Boolean)
    .sort();

  return {
    totalRecords: filtered.length,
    uniqueCustomers: uniqueCustomers.size,
    uniqueMeters: uniqueMeters.size,

    validEnergyRecords,
    invalidEnergyRecords:
      filtered.length - validEnergyRecords,

    missingCustomerIDs,
    missingMeterIDs,

    duplicateReadingIDs,
    duplicateMeterIntervals,

    readingTypes: countValues(
      filtered.map((row) => row.ReadingType)
    ),

    validationStatuses: countValues(
      filtered.map((row) => row.ValidationStatus)
    ),

    dateRange: {
      firstReading: timestamps[0] ?? null,
      lastReading:
        timestamps[timestamps.length - 1] ?? null,
    },
  };
}