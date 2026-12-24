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

export interface DeliveryMeterInfo {
  MeterID: string;
  InstallationDate?: string;
  MeterStatus?: string;
}

export interface DeliveryReportingPeriod {
  fromDate?: string;
  toDate?: string;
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

function createTimestamp(
  year: number,
  month: number,
  day: number,
  hour = 0,
  minute = 0,
  second = 0
): number | null {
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

function parseTimestamp(
  value: string
): number | null {
  if (typeof value !== "string") {
    return null;
  }

  const match = value.trim().match(
    /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?$/
  );

  if (!match) {
    return null;
  }

  return createTimestamp(
    Number(match[1]),
    Number(match[2]),
    Number(match[3]),
    Number(match[4]),
    Number(match[5]),
    Number(match[6] ?? 0)
  );
}

function parseDateOnly(
  value?: string
): number | null {
  if (!value) {
    return null;
  }

  const match = value.trim().match(
    /^(\d{4})-(\d{2})-(\d{2})$/
  );

  if (!match) {
    return null;
  }

  return createTimestamp(
    Number(match[1]),
    Number(match[2]),
    Number(match[3])
  );
}

function getInstallationTimestamp(
  value?: string
): number | null {
  if (!value) {
    return null;
  }

  const text = value.trim();

  return (
    parseDateOnly(text) ??
    parseTimestamp(text)
  );
}

function getMonth(
  timestamp: number
): number {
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
    const key =
      typeof value === "string"
        ? value.trim() || "Not Specified"
        : "Not Specified";

    result[key] =
      (result[key] ?? 0) + 1;
  }

  return result;
}

export function calculateDeliveryQuality(
  records: DeliveryQualityRecord[],
  filters: DeliveryQualityFilters,
  masterMeterIDs: string[],
  meterInfo: DeliveryMeterInfo[] = [],
  reportingPeriod: DeliveryReportingPeriod = {}
): DeliveryQualitySummary {
  // Geographic filtering
  const geographicallyFilteredRecords =
    records.filter(
      (row) =>
        matches(filters.regions, row.Province) &&
        matches(
          filters.deliveryClusters,
          row.Cluster
        ) &&
        matches(
          filters.deliveryOUs,
          row.OU
        ) &&
        matches(
          filters.deliveryCNCs,
          row.CNC
        ) &&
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

  // Reporting period boundaries
  const selectedStart = parseDateOnly(
    reportingPeriod.fromDate
  );

  const selectedEndDate = parseDateOnly(
    reportingPeriod.toDate
  );

  const selectedEnd =
    selectedEndDate === null
      ? null
      : selectedEndDate +
        24 * 60 * 60 * 1000 -
        INTERVAL_MS;

  // Apply date filtering inside the calculator.
  const filteredRecords =
    geographicallyFilteredRecords.filter(
      (row) => {
        const timestamp = parseTimestamp(
          row.ReadingDateTime
        );

        if (timestamp === null) {
          return false;
        }

        if (
          selectedStart !== null &&
          timestamp < selectedStart
        ) {
          return false;
        }

        if (
          selectedEnd !== null &&
          timestamp > selectedEnd
        ) {
          return false;
        }

        return true;
      }
    );

  // Hierarchy coverage
  const totalRecords =
    filteredRecords.length;

  const matchedRecords =
    filteredRecords.filter(
      (row) => row.HierarchyMatched
    ).length;

  const unmatchedRecords =
    totalRecords - matchedRecords;

  // Meter master coverage
  const masterSet = new Set(
    masterMeterIDs.filter(Boolean)
  );

  const deliveryMeterIDs = new Set(
    filteredRecords
      .map((row) => row.MeterID)
      .filter(Boolean)
  );

  const matchedMeters = [
    ...deliveryMeterIDs,
  ].filter((meterID) =>
    masterSet.has(meterID)
  ).length;

  const unmatchedMeters =
    deliveryMeterIDs.size - matchedMeters;

  // Meter installation dates
  const installationMap = new Map<
    string,
    number
  >();

  for (const meter of meterInfo) {
    const timestamp =
      getInstallationTimestamp(
        meter.InstallationDate
      );

    if (timestamp !== null) {
      installationMap.set(
        meter.MeterID,
        timestamp
      );
    }
  }

  // Unique 30-minute readings
  const readingCountMap = new Map<
    string,
    number
  >();

  let firstTimestamp = Infinity;
  let lastTimestamp = -Infinity;

  for (const row of filteredRecords) {
    if (!row.MeterID) {
      continue;
    }

    const timestamp = parseTimestamp(
      row.ReadingDateTime
    );

    if (timestamp === null) {
      continue;
    }

    if (
      timestamp % INTERVAL_MS !== 0
    ) {
      continue;
    }

    const key =
      `${row.MeterID}|${timestamp}`;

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

  // Duplicate detection
  const duplicateReadingGroups = [
    ...readingCountMap.values(),
  ].filter(
    (count) => count > 1
  ).length;

  const duplicateReadingRecords = [
    ...readingCountMap.values(),
  ].reduce(
    (sum, count) =>
      sum + Math.max(0, count - 1),
    0
  );

  // Determine reporting window
  const hasReadings =
    Number.isFinite(firstTimestamp) &&
    Number.isFinite(lastTimestamp);

  const reportingStart =
    selectedStart ??
    (hasReadings ? firstTimestamp : null);

  const reportingEnd =
    selectedEnd ??
    (hasReadings ? lastTimestamp : null);

  // Completeness calculation
  const missingByMonth = new Map<
    number,
    number
  >();

  let expectedReadings = 0;
  let availableReadings = 0;
  let missingReadings = 0;

  const reportingMonths =
    new Set<number>();

  if (
    reportingStart !== null &&
    reportingEnd !== null &&
    reportingStart <= reportingEnd
  ) {
    for (
      let timestamp = reportingStart;
      timestamp <= reportingEnd;
      timestamp += INTERVAL_MS
    ) {
      const month = getMonth(
        timestamp );

      reportingMonths.add(month);

      for (const meterID of deliveryMeterIDs) {
        const installationDate =
          installationMap.get(meterID);

        // Do not expect readings before installation.
        if (
          installationDate !== undefined &&
          timestamp < installationDate
        ) {
          continue;
        }

        expectedReadings++;

        const key =
          `${meterID}|${timestamp}`;

        if (readingCountMap.has(key)) {
          availableReadings++;
        } else {
          missingReadings++;

          missingByMonth.set(
            month,
            (missingByMonth.get(month) ?? 0) + 1
          );
        }
      }
    }
  }

  const sortedMonths = [
    ...reportingMonths,
  ].sort(
    (a, b) => a - b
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
      deliveryMeters:
        deliveryMeterIDs.size,
      matchedMeters,
      unmatchedMeters,
      coveragePercent: percentage(
        matchedMeters,
        deliveryMeterIDs.size
      ),
    },

    monthlyCoverage: {
      reportingMonths:
        sortedMonths,
      expectedReadings,
      availableReadings,
      missingReadings,
      coveragePercent: percentage(
        availableReadings,
        expectedReadings
      ),

      missingReadingsByMonth:
        sortedMonths.map(
          (month) => ({
            month,
            missing:
              missingByMonth.get(month) ?? 0,
          })
        ),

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