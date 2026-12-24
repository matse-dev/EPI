import "server-only";

import * as XLSX from "xlsx";
import fs from "fs";

import { loadCustomers } from "./customersLoader";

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

interface CustomerMeterRecord {
  CustomerID: string;
  MeterID: string;
  TransformerID: string;
  Province: string;
  Town: string;
}

let cachedConsumption: ConsumptionRecord[] | null = null;

function normalise(value: unknown): string {
  return String(value ?? "").trim();
}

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

function formatDateTime(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  second: number
): string | null {
  const date = new Date(
    Date.UTC(year, month - 1, day, hour, minute, second)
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

  const pad = (value: number) =>
    String(value).padStart(2, "0");

  return (
    `${year}-${pad(month)}-${pad(day)} ` +
    `${pad(hour)}:${pad(minute)}:${pad(second)}`
  );
}

function parseDateTime(value: unknown): string | null {
  // Excel Date objects
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) {
      return null;
    }

    return formatDateTime(
      value.getUTCFullYear(),
      value.getUTCMonth() + 1,
      value.getUTCDate(),
      value.getUTCHours(),
      value.getUTCMinutes(),
      value.getUTCSeconds()
    );
  }

  // Excel numeric date serials
  if (typeof value === "number") {
    const parsed = XLSX.SSF.parse_date_code(value);

    if (!parsed) return null;

    return formatDateTime(
      parsed.y,
      parsed.m,
      parsed.d,
      parsed.H,
      parsed.M,
      Math.floor(parsed.S)
    );
  }

  if (typeof value !== "string") {
    return null;
  }

  const text = value.trim();

  // Supported:
  // 2026-01-01
  // 2026-01-01 00:30
  // 2026-01-01 00:30:00
  // 2026-01-01T00:30
  // 2026-01-01T00:30:00
  // 2026-01-01T00:30:00.000

const match = text.match(
  /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?$/
);
  if (!match) return null;

  return formatDateTime(
    Number(match[1]),
    Number(match[2]),
    Number(match[3]),
    Number(match[4] ?? 0),
    Number(match[5] ?? 0),
    Number(match[6] ?? 0)
  );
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
    cellDates: false,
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
    raw: true,
  });

  const customers = await loadCustomers();

  const customerMap = new Map<
    string,
    CustomerMeterRecord
  >();

  for (const customer of customers) {
    const customerID = normalise(
      customer.CustomerID
    );

    if (!customerID) continue;

    customerMap.set(customerID, {
      CustomerID: customerID,
      MeterID: normalise(customer.MeterID),
      TransformerID: normalise(
        customer.TransformerID
      ),
      Province: normalise(customer.Province),
      Town: normalise(customer.Town),
    });
  }

  const records: ConsumptionRecord[] = [];

  let invalidDates = 0;
  let invalidEnergy = 0;
  let missingCustomers = 0;
  let meterMismatches = 0;
  let transformerMismatches = 0;
  let geographicMismatches = 0;

  let earliestTimestamp: string | null = null;
  let latestTimestamp: string | null = null;

  for (const row of rows) {
    const readingDateTime = parseDateTime(
      row.ReadingDateTime
    );

    if (!readingDateTime) {
      invalidDates++;
      continue;
    }

    const energy = toNumber(row.kWh);

    if (energy === null || energy < 0) {
      invalidEnergy++;
      continue;
    }

    const customerID = normalise(
      row.CustomerID
    );

    const meterID = normalise(
      row.MeterID
    );

    const transformerID = normalise(
      row.TransformerID
    );

    const province = normalise(
      row.Province
    );

    const town = normalise(
      row.Town
    );

    const customer = customerMap.get(
      customerID
    );

    if (!customer) {
      missingCustomers++;
    } else {
      if (
        customer.MeterID &&
        customer.MeterID !== meterID
      ) {
        meterMismatches++;
      }

      if (
        customer.TransformerID &&
        customer.TransformerID !== transformerID
      ) {
        transformerMismatches++;
      }

      if (
        (customer.Province &&
          customer.Province !== province) ||
        (customer.Town &&
          customer.Town !== town)
      ) {
        geographicMismatches++;
      }
    }

    records.push({
      ReadingID: normalise(row.ReadingID),
      ReadingDateTime: readingDateTime,
      CustomerID: customerID,
      MeterID: meterID,
      TransformerID: transformerID,
      Province: province,
      Town: town,
      TariffCode: normalise(row.TariffCode),
      kWh: energy,
      DemandKW: toNumber(row.DemandKW),
      PowerFactor: toNumber(row.PowerFactor),
      Voltage: toNumber(row.Voltage),
      Current: toNumber(row.Current),
      ReadingType: normalise(
        row.ReadingType
      ),
      ValidationStatus: normalise(
        row.ValidationStatus
      ),
    });

    if (
      earliestTimestamp === null ||
      readingDateTime < earliestTimestamp
    ) {
      earliestTimestamp = readingDateTime;
    }

    if (
      latestTimestamp === null ||
      readingDateTime > latestTimestamp
    ) {
      latestTimestamp = readingDateTime;
    }
  }

  console.info("[EPI Consumption Loader]", {
    sourceRows: rows.length,
    loadedRecords: records.length,
    invalidDates,
    invalidEnergy,
    missingCustomers,
    meterMismatches,
    transformerMismatches,
    geographicMismatches,
    earliestTimestamp,
    latestTimestamp,
  });

  if (
    missingCustomers > 0 ||
    meterMismatches > 0 ||
    transformerMismatches > 0 ||
    geographicMismatches > 0
  ) {
    console.warn(
      "[EPI] Consumption/customer relationship inconsistencies detected. Original records preserved."
    );
  }

  cachedConsumption = records;

  return cachedConsumption;
}