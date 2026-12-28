import * as XLSX from "xlsx";
import fs from "fs";

export interface HistoricalEnergyDeliveredRecord {
  MeterID: string;
  ReadingDateTime: string;
  EnergyDeliveredKWh: number;
  ReadingType: string;
  ReadingStatus: string;
  QualityFlag: string;
  DataOrigin: string;
}

type ExcelRow = Record<string, unknown>;

let cachedData: HistoricalEnergyDeliveredRecord[] | null = null;

function text(value: unknown): string {
  return String(value ?? "").trim();
}

function numberOrNull(value: unknown): number | null {
  if (
    value === null ||
    value === undefined ||
    text(value) === ""
  ) {
    return null;
  }

  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }

  const raw = text(value).replace(/\s/g, "");

  const normalised = raw.includes(",")
    ? raw.replace(/\./g, "").replace(",", ".")
    : raw;

  const result = Number(normalised);

  return Number.isFinite(result) ? result : null;
}

function formatDateTime(value: unknown): string {
  if (value instanceof Date) {
    const year = value.getFullYear();

    const month = String(
      value.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
      value.getDate()
    ).padStart(2, "0");

    const hour = String(
      value.getHours()
    ).padStart(2, "0");

    const minute = String(
      value.getMinutes()
    ).padStart(2, "0");

    const second = String(
      value.getSeconds()
    ).padStart(2, "0");

    return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
  }

  if (typeof value === "number") {
    const parsed = XLSX.SSF.parse_date_code(value);

    if (!parsed) {
      return "";
    }

    const year = parsed.y;

    const month = String(
      parsed.m
    ).padStart(2, "0");

    const day = String(
      parsed.d
    ).padStart(2, "0");

    const hour = String(
      parsed.H
    ).padStart(2, "0");

    const minute = String(
      parsed.M
    ).padStart(2, "0");

    const second = String(
      Math.floor(parsed.S)
    ).padStart(2, "0");

    return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
  }

  const valueText = text(value);

  if (!valueText) {
    return "";
  }

  const parsed = new Date(valueText);

  if (Number.isNaN(parsed.getTime())) {
    return valueText;
  }

  return valueText
    .replace("T", " ")
    .replace("Z", "")
    .slice(0, 19);
}

export async function loadHistoricalEnergyDelivered(): Promise<
  HistoricalEnergyDeliveredRecord[]
> {
  if (cachedData) {
    return cachedData;
  }

  const filePath =
    "C:\\Users\\matse\\OneDrive\\Monamodi_AI_Projects\\DemoDS\\MLTrainingData\\historical_energy_delivered.xlsx";

  if (!fs.existsSync(filePath)) {
    throw new Error(
      `Historical energy delivery file not found: ${filePath}`
    );
  }

  const buffer = fs.readFileSync(filePath);

  const workbook = XLSX.read(buffer, {
    type: "buffer",
    cellDates: true,
  });

  const worksheet =
    workbook.Sheets["EnergyDeliveredHistory"] ??
    workbook.Sheets[workbook.SheetNames[0]];

  if (!worksheet) {
    throw new Error(
      "Historical energy delivery worksheet not found"
    );
  }

  const rows = XLSX.utils.sheet_to_json<ExcelRow>(
    worksheet,
    {
      defval: null,
    }
  );

  const results: HistoricalEnergyDeliveredRecord[] = [];

  for (const row of rows) {
    const meterID = text(row.MeterID);

    const readingDateTime = formatDateTime(
      row.ReadingDateTime
    );

    const energy = numberOrNull(
      row.EnergyDeliveredKWh
    );

    if (
      !meterID ||
      !readingDateTime ||
      energy === null ||
      energy < 0
    ) {
      continue;
    }

    results.push({
      MeterID: meterID,
      ReadingDateTime: readingDateTime,
      EnergyDeliveredKWh: energy,

      ReadingType: text(row.ReadingType),
      ReadingStatus: text(row.ReadingStatus),
      QualityFlag: text(row.QualityFlag),
      DataOrigin: text(row.DataOrigin),
    });
  }

  cachedData = results;

  console.log("Historical Energy Delivery Loaded:", {
    TotalRecords: results.length,

    UniqueMeters: new Set(
      results.map((row) => row.MeterID)
    ).size,
  });

  return cachedData;
}