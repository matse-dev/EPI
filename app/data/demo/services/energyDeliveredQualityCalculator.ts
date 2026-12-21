export interface DeliveryQualityRecord {
  MeterID: string;
  ReadingDateTime: string;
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

const INTERVAL_MS = 30 * 60 * 1000;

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

// Parse timestamps in YYYY-MM-DD HH:mm:ss format
function parseTimestamp(value: string): number | null {
  const match = value.trim().match(
    /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2}):(\d{2})$/
  );

  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const second = Number(match[6]);

  const timestamp = Date.UTC(
    year,
    month - 1,
    day,
    hour,
    minute,
    second
  );

  const date = new Date(timestamp);

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day ||
    date.getUTCHours() !== hour ||
    date.getUTCMinutes() !== minute ||
    date.getUTCSeconds() !== second
  ) {
    return null;
  }

  return timestamp;
}

function getMonth(timestamp: number): number {
  const date = new Date(timestamp);

  return (
    date.getUTCFullYear() * 100 +
    date.getUTCMonth() +
    1
  );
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

  // GEOGRAPHIC HIERARCHY FILTERING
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

  // HIERARCHY COVERAGE
  const totalRecords = filteredRecords.length;

  const matchedRecords = filteredRecords.filter(
    (row) => row.HierarchyMatched
  ).length;

  const unmatchedRecords =
    totalRecords - matchedRecords;

  // METER MASTER COVERAGE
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

  // COUNT UNIQUE 30-MINUTE METER READINGS
  const readingCountMap = new Map<string, number>();

  let firstTimestamp = Infinity;
  let lastTimestamp = -Infinity;

  for (const row of filteredRecords) {
    const timestamp = parseTimestamp(
      row.ReadingDateTime
    );

    if (timestamp === null) {
      continue;
    }

    // Only accept aligned 30-minute intervals
    if (timestamp % INTERVAL_MS !== 0) {
      continue;
    }

    const key = `${row.MeterID}|${timestamp}`;

    readingCountMap.set(
      key,
      (readingCountMap.get(key) ?? 0) + 1
    );

    firstTimestamp = Math.min(
      firstTimestamp,
      timestamp
    );

    lastTimestamp = Math.max(
      lastTimestamp,
      timestamp
    );
  }

  // DUPLICATE READINGS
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

  // EXPECTED AND MISSING READINGS
  const missingByMonth = new Map<number, number>();

  let expectedReadings = 0;
  let availableReadings = 0;
  let missingReadings = 0;

  if (
    Number.isFinite(firstTimestamp) &&
    Number.isFinite(lastTimestamp)
  ) {
    const intervalCount =
      Math.floor(
        (lastTimestamp - firstTimestamp) /
          INTERVAL_MS
      ) + 1;

    expectedReadings =
      intervalCount * deliveryMeterIDs.size;

    availableReadings = readingCountMap.size;

    for (
      let timestamp = firstTimestamp;
      timestamp <= lastTimestamp;
      timestamp += INTERVAL_MS
    ) {
      const month = getMonth(timestamp);

      for (const meterID of deliveryMeterIDs) {
        const key = `${meterID}|${timestamp}`;

        if (!readingCountMap.has(key)) {
          missingReadings++;

          missingByMonth.set(
            month,
            (missingByMonth.get(month) ?? 0) + 1
          );
        }
      }
    }
  }

  // REPORTING MONTHS
  const reportingMonths = [
    ...new Set(
      Number.isFinite(firstTimestamp) &&
      Number.isFinite(lastTimestamp)
        ? Array.from(
            {
              length:
                Math.floor(
                  (lastTimestamp - firstTimestamp) /
                    INTERVAL_MS
                ) + 1,
            },
            (_, index) =>
              getMonth(
                firstTimestamp +
                  index * INTERVAL_MS
              )
          )
        : []
    ),
  ].sort((a, b) => a - b);

  const missingReadingsByMonth =
    reportingMonths.map((month) => ({
      month,
      missing: missingByMonth.get(month) ?? 0,
    }));

  // FINAL QUALITY SUMMARY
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