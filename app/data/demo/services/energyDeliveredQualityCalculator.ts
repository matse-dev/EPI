export interface DeliveryQualityRecord {
  MeterID: string;
  Month: number;
  EnergyDeliveredKWh: number;

  Province: string;
  Cluster: string;
  OU: string;
  CNC: string;
  SubstationID: string;
  FeederID: string;

  HierarchyMatched: boolean;

  ReadingType: string;
  ReadingStatus: string;
  DataOrigin: string;
  QualityFlag: string;
}

export interface DeliveryQualityFilters {
  regions: string[];
  deliveryClusters: string[];
  deliveryOUs: string[];
  deliveryCNCs: string[];
  deliverySubstations: string[];
  deliveryFeeders: string[];
  deliveryMeters: string[];
}

export interface DeliveryQualitySummary {
  hierarchyCoverage: {
    totalRecords: number;
    matchedRecords: number;
    unmatchedRecords: number;
    coveragePercent: number;
  };

  meterCoverage: {
    deliveryMeters: number;
    matchedMeters: number;
    unmatchedMeters: number;
    coveragePercent: number;
  };

  monthlyCoverage: {
    reportingMonths: number[];
    expectedReadings: number;
    availableReadings: number;
    missingReadings: number;
    coveragePercent: number;
    missingReadingsByMonth: {
      month: number;
      missing: number;
    }[];
    duplicateReadingGroups: number;
    duplicateReadingRecords: number;
  };

  qualityIndicators: {
    qualityFlags: Record<string, number>;
    readingStatuses: Record<string, number>;
    readingTypes: Record<string, number>;
    dataOrigins: Record<string, number>;
  };
}

function percentage(
  value: number,
  total: number
): number {
  return total === 0
    ? 0
    : Number(((value / total) * 100).toFixed(2));
}

function matches(
  selected: string[],
  value: string
): boolean {
  return (
    selected.length === 0 ||
    selected.includes(value)
  );
}

function isValidMonth(month: number): boolean {
  if (!Number.isInteger(month)) {
    return false;
  }

  const year = Math.floor(month / 100);
  const calendarMonth = month % 100;

  return (
    year >= 1900 &&
    year <= 9999 &&
    calendarMonth >= 1 &&
    calendarMonth <= 12
  );
}

function monthIndex(month: number): number {
  const year = Math.floor(month / 100);
  const calendarMonth = month % 100;

  return year * 12 + calendarMonth - 1;
}

function indexToMonth(index: number): number {
  const year = Math.floor(index / 12);
  const calendarMonth = (index % 12) + 1;

  return year * 100 + calendarMonth;
}

function countValues(
  values: string[]
): Record<string, number> {
  const result: Record<string, number> = {};

  for (const value of values) {
    const key = value.trim() || "Not Specified";
    result[key] = (result[key] ?? 0) + 1;
  }

  return result;
}

export function calculateDeliveryQuality(
  records: DeliveryQualityRecord[],
  filters: DeliveryQualityFilters,
  masterMeterIDs: string[]
): DeliveryQualitySummary {
  // Apply the existing geographic hierarchy filters.
  const filteredRecords = records.filter(
    (row) =>
      matches(filters.regions, row.Province) &&
      matches(
        filters.deliveryClusters,
        row.Cluster
      ) &&
      matches(filters.deliveryOUs, row.OU) &&
      matches(filters.deliveryCNCs, row.CNC) &&
      matches(
        filters.deliverySubstations,
        row.SubstationID
      ) &&
      matches(
        filters.deliveryFeeders,
        row.FeederID
      ) &&
      matches(
        filters.deliveryMeters,
        row.MeterID
      )
  );

  // Hierarchy matching
  const totalRecords = filteredRecords.length;

  const matchedRecords = filteredRecords.filter(
    (row) => row.HierarchyMatched
  ).length;

  const unmatchedRecords =
    totalRecords - matchedRecords;

  // Meter master coverage
  const masterSet = new Set(masterMeterIDs);

  const deliveryMeterIDs = new Set(
    filteredRecords.map((row) => row.MeterID)
  );

  const matchedMeters = [
    ...deliveryMeterIDs,
  ].filter((meterID) =>
    masterSet.has(meterID)
  ).length;

  const unmatchedMeters =
    deliveryMeterIDs.size - matchedMeters;

  // Reporting months
  const validMonths = [
    ...new Set(
      filteredRecords
        .map((row) => row.Month)
        .filter(isValidMonth)
    ),
  ].sort((a, b) => a - b);

  const reportingMonths: number[] = [];

  if (validMonths.length > 0) {
    const first = monthIndex(validMonths[0]);
    const last = monthIndex(
      validMonths[validMonths.length - 1]
    );

    for (let index = first; index <= last; index++) {
      reportingMonths.push(indexToMonth(index));
    }
  }

  // Reading availability and duplicates
  const readingCountMap = new Map<string, number>();

  for (const row of filteredRecords) {
    if (!isValidMonth(row.Month)) {
      continue;
    }

    const key = `${row.MeterID}|${row.Month}`;

    readingCountMap.set(
      key,
      (readingCountMap.get(key) ?? 0) + 1
    );
  }

  let expectedReadings = 0;
  let availableReadings = 0;
  let missingReadings = 0;

  const missingReadingsByMonth: {
    month: number;
    missing: number;
  }[] = [];

  for (const month of reportingMonths) {
    let missingForMonth = 0;

    for (const meterID of deliveryMeterIDs) {
      expectedReadings++;

      const key = `${meterID}|${month}`;

      if (readingCountMap.has(key)) {
        availableReadings++;
      } else {
        missingReadings++;
        missingForMonth++;
      }
    }

    missingReadingsByMonth.push({
      month,
      missing: missingForMonth,
    });
  }

  const duplicateReadingGroups = [
    ...readingCountMap.values(),
  ].filter((count) => count > 1).length;

  const duplicateReadingRecords = [
    ...readingCountMap.values(),
  ].reduce(
    (sum, count) =>
      sum + Math.max(0, count - 1),
    0
  );

  return {
    hierarchyCoverage: {
      totalRecords,
      matchedRecords,
      unmatchedRecords,
      coveragePercent: percentage(
        matchedRecords,
        totalRecords
      ),
    },

    meterCoverage: {
      deliveryMeters: deliveryMeterIDs.size,
      matchedMeters,
      unmatchedMeters,
      coveragePercent: percentage(
        matchedMeters,
        deliveryMeterIDs.size
      ),
    },

    monthlyCoverage: {
      reportingMonths,
      expectedReadings,
      availableReadings,
      missingReadings,
      coveragePercent: percentage(
        availableReadings,
        expectedReadings
      ),
      missingReadingsByMonth,
      duplicateReadingGroups,
      duplicateReadingRecords,
    },

    qualityIndicators: {
      qualityFlags: countValues(
        filteredRecords.map(
          (row) => row.QualityFlag
        )
      ),
      readingStatuses: countValues(
        filteredRecords.map(
          (row) => row.ReadingStatus
        )
      ),
      readingTypes: countValues(
        filteredRecords.map(
          (row) => row.ReadingType
        )
      ),
      dataOrigins: countValues(
        filteredRecords.map(
          (row) => row.DataOrigin
        )
      ),
    },
  };
}