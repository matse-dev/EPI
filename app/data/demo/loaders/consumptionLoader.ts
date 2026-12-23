import "server-only";

import * as XLSX from "xlsx";
import fs from "fs";

export interface ConsumptionRecord {
  ReadingID: string;
  ReadingDateTime: string;
  CustomerID: string;
  MeterID: string;
  TransformerID: string;
  Province: string;
  Town: string;
  TariffCode: string;
  kWh: number;
  DemandKW: number | null;
  PowerFactor: number | null;
  Voltage: number | null;
  Current: number | null;
  ReadingType: string;
  ValidationStatus: string;
}

let cachedConsumption: ConsumptionRecord[] | null = null;

function toNumber(value: unknown): number | null {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return null;
  }

  const number =
    typeof value === "number"
      ? value
      : Number(
          String(value)
            .trim()
            .replace(/\s/g, "")
            .replace(",", ".")
        );

  return Number.isFinite(number) ? number : null;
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

function parseDateTime(value: unknown): string | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime())
      ? null
      : formatDateTime(value);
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
      : formatDateTime(date);
  }

  if (typeof value !== "string") {
    return null;
  }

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

  return formatDateTime(date);
}

export async function loadConsumption(): Promise<
  ConsumptionRecord[]
> {
  if (cachedConsumption !== null) {
    return cachedConsumption;
  }

  const filePath =
    "C:\\Users\\matse\\OneDrive\\Monamodi_AI_Projects\\DemoDS\\consumption.xlsx";

  const buffer = fs.readFileSync(filePath);

  const workbook = XLSX.read(buffer, {
    type: "buffer",
    cellDates: true,
  });

  const worksheet =
    workbook.Sheets[workbook.SheetNames[0]];

  if (!worksheet) {
    throw new Error(
      "Consumption worksheet not found."
    );
  }

  const rows = XLSX.utils.sheet_to_json<
    Record<string, unknown>
  >(worksheet, {
    defval: "",
  });

  const records: ConsumptionRecord[] = [];

  for (const row of rows) {
    const readingDateTime = parseDateTime(
      row.ReadingDateTime
    );

    if (!readingDateTime) {
      continue;
    }

    const energy = toNumber(row.kWh);

    if (energy === null || energy < 0) {
      continue;
    }

    records.push({
      ReadingID: String(row.ReadingID ?? "").trim(),
      ReadingDateTime: readingDateTime,
      CustomerID: String(row.CustomerID ?? "").trim(),
      MeterID: String(row.MeterID ?? "").trim(),
      TransformerID: String(
        row.TransformerID ?? ""
      ).trim(),
      Province: String(row.Province ?? "").trim(),
      Town: String(row.Town ?? "").trim(),
      TariffCode: String(row.TariffCode ?? "").trim(),
      kWh: energy,
      DemandKW: toNumber(row.DemandKW),
      PowerFactor: toNumber(row.PowerFactor),
      Voltage: toNumber(row.Voltage),
      Current: toNumber(row.Current),
      ReadingType: String(
        row.ReadingType ?? ""
      ).trim(),
      ValidationStatus: String(
        row.ValidationStatus ?? ""
      ).trim(),
    });
  }

  cachedConsumption = records;

  return cachedConsumption;
}