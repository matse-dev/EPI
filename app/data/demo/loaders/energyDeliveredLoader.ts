import "server-only";

import * as XLSX from "xlsx";
import fs from "fs";

import { loadMeters } from "./meterLoader";

export interface EnergyDeliveredRecord {
  MeterID: string;
  ReadingDateTime: string;
  Month: number;
  PeriodStart: string;
  PeriodEnd: string;
  EnergyDeliveredKWh: number;
  ReadingType: string;
  ReadingStatus: string;
  DataOrigin: string;
  QualityFlag: string;
}

let cachedData: EnergyDeliveredRecord[] | null = null;

const INTERVAL_MS = 30 * 60 * 1000;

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

function createUTCDate(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  second: number
): Date | null {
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

  return date;
}

function parseDateTime(value: unknown): Date | null {
  // Excel Date objects
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) {
      return null;
    }

    return createUTCDate(
      value.getFullYear(),
      value.getMonth() + 1,
      value.getDate(),
      value.getHours(),
      value.getMinutes(),
      value.getSeconds()
    );
  }

  // Excel numeric date serials
  if (typeof value === "number") {
    const parsed = XLSX.SSF.parse_date_code(value);

    if (!parsed) {
      return null;
    }

    return createUTCDate(
      parsed.y,
      parsed.m,
      parsed.d,
      parsed.H,
      parsed.M,
      Math.floor(parsed.S)
    );
  }

  // String timestamps
  if (typeof value === "string") {
    const text = value.trim();

    // Supports:
    // 2026-01-01 00:00:00
    // 2026-01-01 00:30
    // 2026-01-01T00:00:00
    // 2026-01-01T00:30

    const match = text.match(
      /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?$/
    );

    if (!match) {
      return null;
    }

    return createUTCDate(
      Number(match[1]),
      Number(match[2]),
      Number(match[3]),
      Number(match[4]),
      Number(match[5]),
      Number(match[6] ?? 0)
    );
  }

  return null;
}

function formatDateTime(date: Date): string {
  const year = date.getUTCFullYear();

  const month = String(
    date.getUTCMonth() + 1
  ).padStart(2, "0");

  const day = String(
    date.getUTCDate()
  ).padStart(2, "0");

  const hour = String(
    date.getUTCHours()
  ).padStart(2, "0");

  const minute = String(
    date.getUTCMinutes()
  ).padStart(2, "0");

  const second = String(
    date.getUTCSeconds()
  ).padStart(2, "0");

  return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
}

function formatDate(date: Date): string {
  return formatDateTime(date).slice(0, 10);
}

export async function loadEnergyDelivered(): Promise<
  EnergyDeliveredRecord[]
> {
  if (cachedData !== null) {
    return cachedData;
  }

  const filePath =
    "C:\\Users\\matse\\OneDrive\\Monamodi_AI_Projects\\DemoDS\\energy_delivered.xlsx";

  const buffer = fs.readFileSync(filePath);

  const workbook = XLSX.read(buffer, {
    type: "buffer",
    cellDates: false,
  });

  const worksheet =
    workbook.Sheets["EnergyDelivered"];

  if (!worksheet) {
    throw new Error(
      "EnergyDelivered worksheet not found in energy_delivered.xlsx"
    );
  }

  const rows = XLSX.utils.sheet_to_json<
    Record<string, unknown>
  >(worksheet, {
    defval: "",
    raw: true,
  });

  // Validate against feeder delivery meters
  const meters = await loadMeters();

  const deliveryMeterIDs = new Set<string>(
    meters
      .filter(
        (meter) =>
          meter.MeterType
            .toLowerCase()
            .includes("delivery") &&
          meter.FeederID !== ""
      )
      .map((meter) => meter.MeterID)
  );

  const records: EnergyDeliveredRecord[] = [];

  let invalidMeters = 0;
  let invalidDates = 0;
  let invalidEnergy = 0;
  let unalignedReadings = 0;

  for (const row of rows) {
    const meterID = String(
      row.MeterID ?? ""
    ).trim();

    if (!deliveryMeterIDs.has(meterID)) {
      invalidMeters++;
      continue;
    }

    const date = parseDateTime(
      row.ReadingDateTime
    );

    if (!date) {
      invalidDates++;
      continue;
    }

    // Validate 30-minute interval alignment
    if (date.getTime() % INTERVAL_MS !== 0) {
      unalignedReadings++;
      continue;
    }

    const energy = toNumber(
      row.EnergyDeliveredKWh
    );

    if (
      !Number.isFinite(energy) ||
      energy < 0
    ) {
      invalidEnergy++;
      continue;
    }

    const year = date.getUTCFullYear();
    const month = date.getUTCMonth() + 1;

    const reportingMonth =
      year * 100 + month;

    const intervalEnd = new Date(
      date.getTime() + INTERVAL_MS
    );

    records.push({
      MeterID: meterID,
      ReadingDateTime: formatDateTime(date),
      Month: reportingMonth,
      PeriodStart: formatDate(date),
      PeriodEnd: formatDate(intervalEnd),
      EnergyDeliveredKWh: energy,

      ReadingType: String(
        row.ReadingType ?? "Interval"
      ).trim(),

      ReadingStatus: String(
        row.ReadingStatus ?? ""
      ).trim(),

      DataOrigin: String(
        row.DataOrigin ?? ""
      ).trim(),

      QualityFlag: String(
        row.QualityFlag ?? ""
      ).trim(),
    });
  }

  console.info("[EPI Energy Delivered Loader]", {
    totalSourceRows: rows.length,
    loadedRecords: records.length,
    invalidMeters,
invalidDates,
    invalidEnergy,
    unalignedReadings,

    firstReading:
      records[0]?.ReadingDateTime ?? null,

    lastReading:
      records[records.length - 1]
        ?.ReadingDateTime ?? null,
  });

  if (
    invalidMeters > 0 ||
    invalidDates > 0 ||
    invalidEnergy > 0 ||
    unalignedReadings > 0
  ) {
    console.warn(
      "[EPI] Some energy delivery readings were excluded because of invalid meter relationships, timestamps or energy values."
    );
  }

  cachedData = records;

  return cachedData;
}