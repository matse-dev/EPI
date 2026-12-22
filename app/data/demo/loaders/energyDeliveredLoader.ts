import "server-only";

import * as XLSX from "xlsx";
import fs from "fs";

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

function parseDateTime(value: unknown): Date | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime())
      ? null
      : value;
  }

  if (typeof value === "number") {
    const parsed = XLSX.SSF.parse_date_code(value);

    if (!parsed) {
      return null;
    }

    const date = new Date(
      Date.UTC(
        parsed.y,
        parsed.m - 1,
        parsed.d,
        parsed.H,
        parsed.M,
        Math.floor(parsed.S)
      )
    );

    return Number.isNaN(date.getTime())
      ? null
      : date;
  }

  if (typeof value === "string") {
    const text = value.trim();

    // Supports:
    // 2026-01-01 00:30
    // 2026-01-01 00:30:00
    // 2026-01-01T00:30
    // 2026-01-01T00:30:00
    const match = text.match(
      /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?$/
    );

    if (!match) {
      return null;
    }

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
    cellDates: true,
  });

  const worksheet = workbook.Sheets["EnergyDelivered"];

  if (!worksheet) {
    throw new Error(
      "EnergyDelivered worksheet not found in energy_delivered.xlsx"
    );
  }

  const rows = XLSX.utils.sheet_to_json<
    Record<string, unknown>
  >(worksheet, {
    defval: "",
  });

  const records: EnergyDeliveredRecord[] = [];

  for (const row of rows) {
    const meterID = String(
      row.MeterID ?? ""
    ).trim();

    const date = parseDateTime(
      row.ReadingDateTime
    );

    const energy = toNumber(
      row.EnergyDeliveredKWh
    );

    if (
      !meterID ||
      !date ||
      !Number.isFinite(energy) ||
      energy < 0
    ) {
      continue;
    }

    const year = date.getUTCFullYear();
    const month = date.getUTCMonth() + 1;

    const reportingMonth = year * 100 + month;

    const intervalEnd = new Date(
      date.getTime() + 30 * 60 * 1000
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

  cachedData = records;

  return cachedData;
}