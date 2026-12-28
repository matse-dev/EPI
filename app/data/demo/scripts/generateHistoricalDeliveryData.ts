import * as XLSX from "xlsx";
import fs from "fs";
import path from "path";

const DATA_DIRECTORY =
  "C:\\Users\\matse\\OneDrive\\Monamodi_AI_Projects\\DemoDS";

const METERS_FILE = path.join(DATA_DIRECTORY, "meters.xlsx");

const OUTPUT_FILE = path.join(
  DATA_DIRECTORY,
  "MLTrainingData",
  "historical_energy_delivered.xlsx"
);

// Synthetic historical training period
const START_DATE = "2024-06-01";
const END_DATE = "2026-12-27";

interface MeterRecord {
  MeterID: string;
  MeterType: string;
  AssetType: string;
  MeasurementPoint: string;
  MeasurementDirection: string;
  InstallationDate: string;
}

interface HistoricalDeliveryRecord {
  MeterID: string;
  ReadingDateTime: string;
  EnergyDeliveredKWh: number;
  ReadingType: string;
  ReadingStatus: string;
  QualityFlag: string;
  DataOrigin: string;
}

function normalise(value: unknown): string {
  return String(value ?? "").trim().toLowerCase();
}

function parseDate(value: unknown): Date | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  if (typeof value === "number") {
    const parsed = XLSX.SSF.parse_date_code(value);

    if (!parsed) return null;

    return new Date(
      Date.UTC(parsed.y, parsed.m - 1, parsed.d)
    );
  }

  const text = String(value ?? "").trim();

  if (!text) return null;

  const date = new Date(text);

  return Number.isNaN(date.getTime()) ? null : date;
}

function dateOnly(date: Date): string {
  return date.toISOString().slice(0, 10);
}

// Deterministic synthetic variation
function syntheticVariation(
  meterIndex: number,
  dayIndex: number
): number {
  const value =
    Math.sin(meterIndex * 12.9898 + dayIndex * 78.233) *
    43758.5453;

  return value - Math.floor(value);
}

function generateDailyEnergy(
  meterIndex: number,
  dayIndex: number,
  date: Date
): number {
  const baseEnergy = 2500 + (meterIndex % 20) * 350;

  const month = date.getUTCMonth();

  // Illustrative seasonal pattern
  const seasonalFactor =
    1 + 0.12 * Math.cos((2 * Math.PI * (month - 5)) / 12);

  const weekday = date.getUTCDay();

  const weekdayFactor =
    weekday === 0 || weekday === 6 ? 0.94 : 1.03;

  const annualGrowth =
    1 + (date.getUTCFullYear() - 2024) * 0.025;

  const randomFactor =
    0.92 + syntheticVariation(meterIndex, dayIndex) * 0.16;

  const energy =
    baseEnergy *
    seasonalFactor *
    weekdayFactor *
    annualGrowth *
    randomFactor;

  return Math.round(energy * 100) / 100;
}

function loadDeliveryMeters(): MeterRecord[] {
  if (!fs.existsSync(METERS_FILE)) {
    throw new Error(`Meters file not found: ${METERS_FILE}`);
  }

  const workbook = XLSX.readFile(METERS_FILE, {
    cellDates: true,
  });

  const worksheet = workbook.Sheets["Meters"];

  if (!worksheet) {
    throw new Error("Meters worksheet not found");
  }

  const rows = XLSX.utils.sheet_to_json<
    Record<string, unknown>
  >(worksheet, {
    defval: "",
  });

  const meters: MeterRecord[] = rows.map((row) => ({
    MeterID: String(row.MeterID ?? "").trim(),
    MeterType: String(row.MeterType ?? "").trim(),
    AssetType: String(row.AssetType ?? "").trim(),
    MeasurementPoint: String(
      row.MeasurementPoint ?? ""
    ).trim(),
    MeasurementDirection: String(
      row.MeasurementDirection ?? ""
    ).trim(),
    InstallationDate: String(
      row.InstallationDate ?? ""
    ).trim(),
  }));

  const deliveryMeters = meters.filter(
    (meter) =>
      meter.MeterID !== "" &&
      normalise(meter.MeterType) === "feeder delivery" &&
      normalise(meter.AssetType) === "feeder" &&
      normalise(meter.MeasurementPoint) === "feeder head" &&
      normalise(meter.MeasurementDirection) === "import"
  );

  const meterIDs = new Set<string>();

  for (const meter of deliveryMeters) {
    if (meterIDs.has(meter.MeterID)) {
      throw new Error(
        `Duplicate delivery MeterID: ${meter.MeterID}`
      );
    }

    meterIDs.add(meter.MeterID);
  }

  if (deliveryMeters.length === 0) {
    throw new Error("No feeder delivery meters found");
  }

  return deliveryMeters;
}

function generateHistoricalDeliveryData(): void {
  const meters = loadDeliveryMeters();

  const startDate = new Date(`${START_DATE}T00:00:00Z`);
  const endDate = new Date(`${END_DATE}T00:00:00Z`);

  const records: HistoricalDeliveryRecord[] = [];

  meters.forEach((meter, meterIndex) => {
    const installationDate = parseDate(
      meter.InstallationDate
    );

    const meterStartDate =
      installationDate && installationDate > startDate
        ? installationDate
        : startDate;

    let dayIndex = 0;

    for (
      let timestamp = Date.UTC(
        meterStartDate.getUTCFullYear(),
        meterStartDate.getUTCMonth(),
        meterStartDate.getUTCDate()
      );
      timestamp <= endDate.getTime();
      timestamp += 24 * 60 * 60 * 1000
    ) {
      const date = new Date(timestamp);

      const energy = generateDailyEnergy(
        meterIndex,
        dayIndex,
        date
      );

      records.push({
        MeterID: meter.MeterID,
        ReadingDateTime: `${dateOnly(date)} 00:00:00`,
        EnergyDeliveredKWh: energy,
        ReadingType: "Daily Energy Delivered",
        ReadingStatus: "Simulated",
        QualityFlag: "NOT_OBSERVED",
        DataOrigin: "SYNTHETIC DEMO",
      });

      dayIndex++;
    }
  });

  if (records.length === 0) {
    throw new Error("No historical delivery records generated");
  }

  const worksheet = XLSX.utils.json_to_sheet(records);

  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(
    workbook,
    worksheet,
    "EnergyDeliveredHistory"
  );

  fs.mkdirSync(path.dirname(OUTPUT_FILE), {
    recursive: true,
  });

  // Prevent accidental replacement of existing training data.
  if (fs.existsSync(OUTPUT_FILE)) {
    throw new Error(
      `Output already exists. Existing data preserved: ${OUTPUT_FILE}`
    );
  }

  XLSX.writeFile(workbook, OUTPUT_FILE);

  console.log("Historical Energy Delivery Generated:", {
    DeliveryMeters: meters.length,
    TotalRecords: records.length,
    StartDate: START_DATE,
    EndDate: END_DATE,
    DataOrigin: "SYNTHETIC DEMO",
    OutputFile: OUTPUT_FILE,
  });
}

generateHistoricalDeliveryData();