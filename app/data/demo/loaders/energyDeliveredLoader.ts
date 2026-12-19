import "server-only";
import * as XLSX from "xlsx";
import fs from "fs";

export interface EnergyDeliveredRecord {
  MeterID: string;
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
  if (value === null || value === undefined || value === "") {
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

export async function loadEnergyDelivered(): Promise<
  EnergyDeliveredRecord[]
> {
  if (cachedData) {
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

  cachedData = rows
    .map((row): EnergyDeliveredRecord => ({
      MeterID: String(row.MeterID ?? "").trim(),
      Month: toNumber(row.Month),
      PeriodStart: String(row.PeriodStart ?? ""),
      PeriodEnd: String(row.PeriodEnd ?? ""),
      EnergyDeliveredKWh: toNumber(
        row.EnergyDeliveredKWh
      ),
      ReadingType: String(row.ReadingType ?? ""),
      ReadingStatus: String(row.ReadingStatus ?? ""),
      DataOrigin: String(row.DataOrigin ?? ""),
      QualityFlag: String(row.QualityFlag ?? ""),
    }))
    .filter(
      (row) =>
        row.MeterID !== "" &&
        Number.isFinite(row.Month) &&
        Number.isFinite(row.EnergyDeliveredKWh) &&
        row.EnergyDeliveredKWh >= 0
    );

  return cachedData;
}
