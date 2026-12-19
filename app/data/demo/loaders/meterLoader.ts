import "server-only";
import * as XLSX from "xlsx";
import fs from "fs";

export interface MeterRecord {
  MeterID: string;
  MeterType: string;
  AssetType: string;
  FeederID: string;
  TransformerID: string;
  MeasurementPoint: string;
  MeasurementDirection: string;
  MeterStatus: string;
  InstallationDate: string;
  DataOrigin: string;
  QualityFlag: string;
  MeterLatitude: number | null;
  MeterLongitude: number | null;
  LocationBasis: string;
}

let cachedMeters: MeterRecord[] | null = null;

function parseCoordinate(value: unknown): number | null {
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
            .replace(",", ".")
        );

  return Number.isFinite(number) ? number : null;
}

export async function loadMeters(): Promise<MeterRecord[]> {
  if (cachedMeters !== null) {
    return cachedMeters;
  }

  const filePath =
    "C:\\Users\\matse\\OneDrive\\Monamodi_AI_Projects\\DemoDS\\meters.xlsx";

  const buffer = fs.readFileSync(filePath);

  const workbook = XLSX.read(buffer, {
    type: "buffer",
    cellDates: true,
  });

  const worksheet = workbook.Sheets["Meters"];

  if (!worksheet) {
    throw new Error(
      "Meters worksheet not found in meters.xlsx"
    );
  }

  const rows = XLSX.utils.sheet_to_json<
    Record<string, unknown>
  >(worksheet, {
    defval: "",
  });

  const meters: MeterRecord[] = rows
    .map((row) => ({
      MeterID: String(row.MeterID ?? "").trim(),
      MeterType: String(row.MeterType ?? "").trim(),
      AssetType: String(row.AssetType ?? "").trim(),
      FeederID: String(row.FeederID ?? "").trim(),
      TransformerID: String(row.TransformerID ?? "").trim(),
      MeasurementPoint: String(
        row.MeasurementPoint ?? ""
      ).trim(),
      MeasurementDirection: String(
        row.MeasurementDirection ?? ""
      ).trim(),
      MeterStatus: String(row.MeterStatus ?? "").trim(),
      InstallationDate: String(
        row.InstallationDate ?? ""
      ),
      DataOrigin: String(row.DataOrigin ?? "").trim(),
      QualityFlag: String(row.QualityFlag ?? "").trim(),
      MeterLatitude: parseCoordinate(
        row.MeterLatitude
      ),
      MeterLongitude: parseCoordinate(
        row.MeterLongitude
      ),
      LocationBasis: String(
        row.LocationBasis ?? ""
      ).trim(),
    }))
    .filter(
      (row) =>
        row.MeterID !== "" &&
        row.FeederID !== ""
    );

  const meterIDs = new Set<string>();

  for (const meter of meters) {
    if (meterIDs.has(meter.MeterID)) {
      throw new Error(
        `Duplicate MeterID found: ${meter.MeterID}`
      );
    }

    meterIDs.add(meter.MeterID);
  }

  cachedMeters = meters;

  return cachedMeters;
}