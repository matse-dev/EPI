import * as XLSX from "xlsx";
import fs from "fs";

export interface HistoricalConsumptionRecord {
  ReadingDateTime: string | number | Date;
  CustomerID: string;
  MeterID: string;
  TransformerID: string;
  Province: string;
  Town: string;
  TariffCode: string;
  kWh: number | string;
  DemandKW: number | string;
}

export interface DailyHistoricalConsumption {
  Date: string;
  TransformerID: string;
  Province: string;
  Town: string;
  TariffCode: string;
  TotalKWh: number;
  AverageDemandKW: number;
  ReadingCount: number;
}

let cachedDailyConsumption:
  | DailyHistoricalConsumption[]
  | null = null;

let cacheTimestamp = 0;

const CACHE_MS = 30000;

function parseNumber(value: unknown): number {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return 0;
  }

  if (typeof value === "number") {
    return Number.isFinite(value) ? value : 0;
  }

  let cleaned = String(value)
    .trim()
    .replace(/\s/g, "");

  if (cleaned.includes(",")) {
    cleaned = cleaned
      .replace(/\./g, "")
      .replace(",", ".");
  }

  const result = Number(cleaned);

  return Number.isFinite(result) ? result : 0;
}

function parseDate(
  value: string | number | Date
): string {
  if (value instanceof Date) {
    return [
      value.getUTCFullYear(),
      String(value.getUTCMonth() + 1).padStart(2, "0"),
      String(value.getUTCDate()).padStart(2, "0"),
    ].join("-");
  }

  if (typeof value === "number") {
    const parsed = XLSX.SSF.parse_date_code(value);

    if (!parsed) return "";

    return [
      parsed.y,
      String(parsed.m).padStart(2, "0"),
      String(parsed.d).padStart(2, "0"),
    ].join("-");
  }

  const raw = String(value ?? "").trim();

  if (!raw) return "";

  // Standard ISO date format
  if (/^\d{4}-\d{2}-\d{2}/.test(raw)) {
    return raw.slice(0, 10);
  }

  // Alternative date formats
  const parsed = new Date(raw);

  if (Number.isNaN(parsed.getTime())) {
    return "";
  }

  return [
    parsed.getFullYear(),
    String(parsed.getMonth() + 1).padStart(2, "0"),
    String(parsed.getDate()).padStart(2, "0"),
  ].join("-");
}

export async function loadHistoricalConsumption(): Promise<
  DailyHistoricalConsumption[]
> {
  const now = Date.now();

  if (
    cachedDailyConsumption &&
    now - cacheTimestamp < CACHE_MS
  ) {
    return cachedDailyConsumption;
  }

  const filePath =
    "C:\\Users\\matse\\OneDrive\\Monamodi_AI_Projects\\DemoDS\\MLTrainingData\\historical_consumption.xlsx";

  if (!fs.existsSync(filePath)) {
    throw new Error(
      `Historical consumption file not found: ${filePath}`
    );
  }

  const buffer = fs.readFileSync(filePath);

  const workbook = XLSX.read(buffer, {
    type: "buffer",
    cellDates: true,
  });

  const worksheet =
    workbook.Sheets[workbook.SheetNames[0]];

  if (!worksheet) {
    throw new Error(
      "Historical consumption worksheet not found"
    );
  }

  const records =
    XLSX.utils.sheet_to_json<HistoricalConsumptionRecord>(
      worksheet,
      {
        defval: null,
        raw: true,
      }
    );

  const dailyMap = new Map<
    string,
    DailyHistoricalConsumption
  >();

  for (const record of records) {
    const date = parseDate(
      record.ReadingDateTime
    );

    const transformerID = String(
      record.TransformerID ?? ""
    ).trim();

    const province = String(
      record.Province ?? ""
    ).trim();

    const town = String(
      record.Town ?? ""
    ).trim();

    const tariffCode = String(
      record.TariffCode ?? ""
    ).trim();

    if (
      !date ||
      !transformerID ||
      !province ||
      !town ||
      !tariffCode
    ) {
      continue;
    }

    const key = [
      date,
      transformerID,
      province,
      town,
      tariffCode,
    ].join("|");

    const kWh = parseNumber(record.kWh);
    const demandKW = parseNumber(
      record.DemandKW
    );

    const existing = dailyMap.get(key);

    if (existing) {
      existing.TotalKWh += kWh;
      existing.AverageDemandKW += demandKW;
      existing.ReadingCount += 1;
    } else {
      dailyMap.set(key, {
        Date: date,
        TransformerID: transformerID,
        Province: province,
        Town: town,
        TariffCode: tariffCode,
        TotalKWh: kWh,
        AverageDemandKW: demandKW,
        ReadingCount: 1,
      });
    }
  }

  cachedDailyConsumption = Array.from(
    dailyMap.values()
  ).map((row) => ({
    ...row,

    AverageDemandKW:
      row.ReadingCount > 0
        ? row.AverageDemandKW / row.ReadingCount
        : 0,
  }));

  cacheTimestamp = Date.now();

  console.log(
    "Historical consumption loaded:",
    {
      SourceRecords: records.length,
      DailyRecords: cachedDailyConsumption.length,
      SampleTariffCodes:
        [
          ...new Set(
            cachedDailyConsumption.map(
              (record) => record.TariffCode
            )
          ),
        ].slice(0, 20),
    }
  );

  return cachedDailyConsumption;
}