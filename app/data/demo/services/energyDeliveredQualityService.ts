import "server-only";

import * as XLSX from "xlsx";
import fs from "fs";

import { loadEnergyDelivered } from "../loaders/energyDeliveredLoader";
import { loadMeters } from "../loaders/meterLoader";
import { getEnergyDeliveredGeography } from "./energyDeliveredGeographyService";

interface RawDeliveryRecord {
  MeterID?: unknown;
  Month?: unknown;
  EnergyDeliveredKWh?: unknown;
}

function toNumber(value: unknown): number {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return NaN;
  }

  if (typeof value === "number") {
    return value;
  }

  return Number(
    String(value)
      .replace(/\s/g, "")
      .replace(",", ".")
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

function percentage(
  value: number,
  total: number
): number {
  if (total === 0) {
    return 0;
  }

  return Number(
    ((value / total) * 100).toFixed(2)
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

export async function getEnergyDeliveredQuality() {
  // Existing validated delivery records
  const delivery = await loadEnergyDelivered();

  // Existing meter master
  const meters = await loadMeters();

  // Existing geographic matching service
  const geography =
    await getEnergyDeliveredGeography();

  // Read raw workbook separately for validation auditing.
  // The existing loader is not modified.
  const filePath =
    "C:\\Users\\matse\\OneDrive\\Monamodi_AI_Projects\\DemoDS\\energy_delivered.xlsx";

  const buffer = fs.readFileSync(filePath);

  const workbook = XLSX.read(buffer, {
    type: "buffer",
    cellDates: true,
  });

  const worksheet =
    workbook.Sheets["EnergyDelivered"];

  if (!worksheet) {
    throw new Error(
      "EnergyDelivered worksheet not found."
    );
  }

  const rawRecords =
    XLSX.utils.sheet_to_json<RawDeliveryRecord>(
      worksheet,
      {
        defval: "",
      }
    );

  // --------------------------------
  // 1. Raw data validation
  // --------------------------------

  let missingMeterIDs = 0;
  let invalidMonthValues = 0;
  let invalidEnergyValues = 0;
  let negativeEnergyValues = 0;
  let excludedRecords = 0;

  for (const row of rawRecords) {
    const meterID = String(
      row.MeterID ?? ""
    ).trim();

    const month = toNumber(row.Month);

    const energy = toNumber(
      row.EnergyDeliveredKWh
    );

    const missingMeter = meterID === "";

    const invalidMonth =
      !Number.isFinite(month);

    const invalidEnergy =
      !Number.isFinite(energy);

    const negativeEnergy =
      Number.isFinite(energy) &&
      energy < 0;

    if (missingMeter) {
      missingMeterIDs++;
    }

    if (invalidMonth) {
      invalidMonthValues++;
    }

    if (invalidEnergy) {
      invalidEnergyValues++;
    }

    if (negativeEnergy) {
      negativeEnergyValues++;
    }

    // Match the existing loader exclusion rules.
    // A record with multiple problems is excluded once.
    if (
      missingMeter ||
      invalidMonth ||
      invalidEnergy ||
      negativeEnergy
    ) {
      excludedRecords++;
    }
  }

  // --------------------------------
  // 2. Hierarchy matching
  // --------------------------------

  const totalDeliveryRecords = delivery.length;

  const matchedRecords =
    geography.records.filter(
      (row) => row.HierarchyMatched
    ).length;

  const unmatchedRecords =
    totalDeliveryRecords - matchedRecords;

  const hierarchyCoveragePercent = percentage(
    matchedRecords,
    totalDeliveryRecords
  );

  // --------------------------------
  // 3. Meter master coverage
  // --------------------------------

  const masterMeterIDs = new Set(
    meters.map((meter) => meter.MeterID)
  );

  const deliveryMeterIDs = new Set(
    delivery.map((row) => row.MeterID)
  );

  const matchedMeterIDs = [
    ...deliveryMeterIDs,
  ].filter((meterID) =>
    masterMeterIDs.has(meterID)
  );

  const unmatchedMeterIDs = [
    ...deliveryMeterIDs,
  ].filter(
    (meterID) => !masterMeterIDs.has(meterID)
  );

  const metersWithoutReadings = [
    ...masterMeterIDs,
  ].filter(
    (meterID) => !deliveryMeterIDs.has(meterID)
  );

  const meterCoveragePercent = percentage(
    matchedMeterIDs.length,
    deliveryMeterIDs.size
  );

  // --------------------------------
  // 4. Monthly reading coverage
  // --------------------------------

  const validReportingMonths = [
    ...new Set(
      delivery
        .map((row) => row.Month)
        .filter(isValidMonth)
    ),
  ].sort((a, b) => a - b);

  const reportingMonths: number[] = [];

  if (validReportingMonths.length > 0) {
    const firstIndex = monthIndex(
      validReportingMonths[0]
    );

    const lastIndex = monthIndex(
      validReportingMonths[
        validReportingMonths.length - 1
      ]
    );

    for (
      let index = firstIndex;
      index <= lastIndex;
      index++
    ) {
      reportingMonths.push(
        indexToMonth(index)
      );
    }
  }

  const readingKeys = new Set(
    delivery
      .filter((row) =>
        isValidMonth(row.Month)
      )
      .map(
        (row) =>
          `${row.MeterID}|${row.Month}`
      )
  );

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

      if (readingKeys.has(key)) {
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

  const monthlyCoveragePercent = percentage(
    availableReadings,
    expectedReadings
  );

  // --------------------------------
  // 5. Duplicate monthly readings
  // --------------------------------

  const readingCountMap =
    new Map<string, number>();

  for (const row of delivery) {
    if (!isValidMonth(row.Month)) {
      continue;
    }

    const key =
      `${row.MeterID}|${row.Month}`;

    readingCountMap.set(
      key,
      (readingCountMap.get(key) ?? 0) + 1
    );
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

  // --------------------------------
  // 6. Reading quality indicators
  // --------------------------------

  const qualityFlags = countValues(
    delivery.map(
      (row) => row.QualityFlag
    )
  );

  const readingStatuses = countValues(
    delivery.map(
      (row) => row.ReadingStatus
    )
  );

  const readingTypes = countValues(
    delivery.map(
      (row) => row.ReadingType
    )
  );

  const dataOrigins = countValues(
    delivery.map(
      (row) => row.DataOrigin
    )
  );

  // --------------------------------
  // Final Data Quality Summary
  // --------------------------------

  return {
    validation: {
      rawRecords: rawRecords.length,
      acceptedRecords: totalDeliveryRecords,
      excludedRecords,
      missingMeterIDs,
      invalidMonthValues,
      invalidEnergyValues,
      negativeEnergyValues,
      acceptedRatePercent: percentage(
        totalDeliveryRecords,
        rawRecords.length
      ),
    },

    hierarchyCoverage: {
      totalRecords: totalDeliveryRecords,
      matchedRecords,
      unmatchedRecords,
      coveragePercent:
        hierarchyCoveragePercent,
    },

    meterCoverage: {
      masterMeters: masterMeterIDs.size,
      deliveryMeters: deliveryMeterIDs.size,
      matchedMeters: matchedMeterIDs.length,
      unmatchedMeters: unmatchedMeterIDs.length,
      metersWithoutReadings:
        metersWithoutReadings.length,
      coveragePercent: meterCoveragePercent,
    },

    monthlyCoverage: {
      reportingMonths,
      expectedReadings,
      availableReadings,
      missingReadings,
      coveragePercent:
        monthlyCoveragePercent,
      missingReadingsByMonth,
      duplicateReadingGroups,
      duplicateReadingRecords,
    },

    qualityIndicators: {
      qualityFlags,
      readingStatuses,
      readingTypes,
      dataOrigins,
    },
  };
}