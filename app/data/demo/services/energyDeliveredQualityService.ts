import "server-only";

import * as XLSX from "xlsx";
import fs from "fs";

import { loadEnergyDelivered } from "../loaders/energyDeliveredLoader";
import { loadMeters } from "../loaders/meterLoader";
import { getEnergyDeliveredGeography } from "./energyDeliveredGeographyService";

import {
  calculateDeliveryQuality,
  DeliveryQualityFilters,
  DeliveryQualityRecord,
} from "./energyDeliveredQualityCalculator";

interface RawDeliveryRecord {
  MeterID?: unknown;
  Month?: unknown;
  EnergyDeliveredKWh?: unknown;
}

const EMPTY_FILTERS: DeliveryQualityFilters = {
  regions: [],
  deliveryClusters: [],
  deliveryOUs: [],
  deliveryCNCs: [],
  deliverySubstations: [],
  deliveryFeeders: [],
  deliveryMeters: [],
};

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

export async function getEnergyDeliveredQuality() {
  // Existing validated delivery records
  const delivery = await loadEnergyDelivered();

  // Existing Meter Master
  const meters = await loadMeters();

  // Delivery records enriched with geography
  const geography =
    await getEnergyDeliveredGeography();

  // Read raw workbook separately for overall validation.
  // The existing loader remains unchanged.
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
  // 1. Overall raw-data validation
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

    if (
      missingMeter ||
      invalidMonth ||
      invalidEnergy ||
      negativeEnergy
    ) {
      excludedRecords++;
    }
  }

  const validation = {
    rawRecords: rawRecords.length,
    acceptedRecords: delivery.length,
    excludedRecords,
    missingMeterIDs,
    invalidMonthValues,
    invalidEnergyValues,
    negativeEnergyValues,
    acceptedRatePercent: percentage(
      delivery.length,
      rawRecords.length
    ),
  };

  // --------------------------------
  // 2. Prepare geographic quality data
  // --------------------------------

  const qualityRecords: DeliveryQualityRecord[] =
    geography.records.map((row) => ({
      MeterID: row.MeterID,
      Month: row.Month,
      EnergyDeliveredKWh:
        row.EnergyDeliveredKWh,

      Province: row.Province,
      Cluster: row.Cluster,
      OU: row.OU,
      CNC: row.CNC,
      SubstationID: row.SubstationID,
      FeederID: row.FeederID,

      HierarchyMatched: row.HierarchyMatched,

      ReadingType: row.ReadingType,
      ReadingStatus: row.ReadingStatus,
      DataOrigin: row.DataOrigin,
      QualityFlag: row.QualityFlag,
    }));

  const masterMeterIDs = meters.map(
    (meter) => meter.MeterID
  );

  // --------------------------------
  // 3. Calculate overall quality
  // --------------------------------

  const overallQuality = calculateDeliveryQuality(
    qualityRecords,
    EMPTY_FILTERS,
    masterMeterIDs
  );

  // Master meters without readings are measured
  // across the complete dataset.
  const deliveryMeterIDs = new Set(
    delivery.map((row) => row.MeterID)
  );

  const metersWithoutReadings =
    masterMeterIDs.filter(
      (meterID) =>
        !deliveryMeterIDs.has(meterID)
    ).length;

  // --------------------------------
  // 4. Return existing dashboard fields
  //    plus geographic calculation inputs
  // --------------------------------

  return {
    validation,

    hierarchyCoverage:
      overallQuality.hierarchyCoverage,

    meterCoverage: {
      masterMeters: new Set(
        masterMeterIDs
      ).size,

      ...overallQuality.meterCoverage,

      metersWithoutReadings,
    },

    monthlyCoverage:
      overallQuality.monthlyCoverage,

    qualityIndicators:
      overallQuality.qualityIndicators,

    // New inputs for client-side geographic filtering
    qualityRecords,
    masterMeterIDs,
  };
}