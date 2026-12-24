import "server-only";

import * as XLSX from "xlsx";
import fs from "fs";

import {
  loadEnergyDelivered,
  type EnergyDeliveredRecord,
} from "../loaders/energyDeliveredLoader";

import { loadMeters } from "../loaders/meterLoader";

import {
  getEnergyDeliveredGeography,
} from "./energyDeliveredGeographyService";

import {
  calculateDeliveryQuality,
  type DeliveryQualityFilters,
  type DeliveryQualityRecord,
  type DeliveryMeterInfo,
} from "./energyDeliveredQualityCalculator";

interface RawDeliveryRecord {
  MeterID?: unknown;
  ReadingDateTime?: unknown;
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
      .trim()
      .replace(/\s/g, "")
      .replace(",", ".")
  );
}

function isValidDateTime(value: unknown): boolean {
  if (value instanceof Date) {
    return !Number.isNaN(value.getTime());
  }

  if (typeof value === "number") {
    return XLSX.SSF.parse_date_code(value) !== null;
  }

  if (typeof value === "string") {
    const text = value.trim();

    const match = text.match(
      /^(\d{4})-(\d{2})-(\d{2})\d{2}:(\d{2})(?::(\d{2}))?$/
    );

    if (!match) return false;

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const hour = Number(match[4]);
    const minute = Number(match[5]);
    const second = Number(match[6] ?? 0);

    const date = new Date(
      Date.UTC(
        year,
        month - 1,
        day,
        hour,
        minute,
        second
      )
    );

    return (
      date.getUTCFullYear() === year &&
      date.getUTCMonth() === month - 1 &&
      date.getUTCDate() === day &&
      date.getUTCHours() === hour &&
      date.getUTCMinutes() === minute &&
      date.getUTCSeconds() === second
    );
  }

  return false;
}

function percentage(
  value: number,
  total: number
): number {
  return total === 0
    ? 0
    : Number(((value / total) * 100).toFixed(2));
}

export async function getEnergyDeliveredQuality() {
  const [
    delivery,
    meters,
    geography,
  ] = await Promise.all([
    loadEnergyDelivered(),
    loadMeters(),
    getEnergyDeliveredGeography(),
  ]);

  // Delivery meters only
  const deliveryMeters = meters.filter(
    (meter) =>
      meter.MeterType
        .toLowerCase()
        .includes("delivery") &&
      meter.FeederID !== ""
  );

  const masterMeterIDs = deliveryMeters.map(
    (meter) => meter.MeterID
  );

  const masterSet = new Set(
    masterMeterIDs
  );

  const meterInfo: DeliveryMeterInfo[] =
    deliveryMeters.map((meter) => ({
      MeterID: meter.MeterID,
      InstallationDate: meter.InstallationDate,
      MeterStatus: meter.MeterStatus,
    }));

  // Raw workbook validation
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

  let missingMeterIDs = 0;
  let invalidMonthValues = 0;
  let invalidEnergyValues = 0;
  let negativeEnergyValues = 0;
  let invalidDeliveryMeters = 0;

  for (const row of rawRecords) {
    const meterID = String(
      row.MeterID ?? ""
    ).trim();

    const validDateTime = isValidDateTime(
      row.ReadingDateTime
    );

    const energy = toNumber(
      row.EnergyDeliveredKWh
    );

    if (!meterID) {
      missingMeterIDs++;
    } else if (!masterSet.has(meterID)) {
      invalidDeliveryMeters++;
    }

    if (!validDateTime) {
      invalidMonthValues++;
    }

    if (!Number.isFinite(energy)) {
      invalidEnergyValues++;
    }

    if (
      Number.isFinite(energy) &&
      energy < 0
    ) {
      negativeEnergyValues++;
    }
  }

  // Reconcile directly with loader output
  const excludedRecords = Math.max(
    0,
    rawRecords.length - delivery.length
  );

  const validation = {
    rawRecords: rawRecords.length,
    acceptedRecords: delivery.length,
    excludedRecords,
    missingMeterIDs,
    invalidMonthValues,
    invalidEnergyValues,
    negativeEnergyValues,
    invalidDeliveryMeters,

    acceptedRatePercent: percentage(
      delivery.length,
      rawRecords.length
    ),
  };

  // Geographic quality records
  const qualityRecords: DeliveryQualityRecord[] =
    geography.records.map((row) => ({
      MeterID: row.MeterID,
      ReadingDateTime: row.ReadingDateTime,
      Month: row.Month,
      EnergyDeliveredKWh: row.EnergyDeliveredKWh,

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

  const overallQuality = calculateDeliveryQuality(
    qualityRecords,
    EMPTY_FILTERS,
    masterMeterIDs,
    meterInfo
  );

  const deliveryMeterIDs = new Set(
    delivery.map(
      (row: EnergyDeliveredRecord) =>
        row.MeterID
    )
  );

  const metersWithoutReadings =
    masterMeterIDs.filter(
      (meterID) =>
        !deliveryMeterIDs.has(meterID)
    ).length;

  return {
    validation,

    hierarchyCoverage:
      overallQuality.hierarchyCoverage,

    meterCoverage: {
      masterMeters: masterSet.size,
      ...overallQuality.meterCoverage,
      metersWithoutReadings,
    },

    monthlyCoverage:
      overallQuality.monthlyCoverage,

    qualityIndicators:
      overallQuality.qualityIndicators,

    qualityRecords,
    masterMeterIDs,
    meterInfo,
  };
}