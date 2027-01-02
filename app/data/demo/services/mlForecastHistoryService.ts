import "server-only";

import fs from "fs";
import path from "path";

const DATA_DIRECTORY =
  "C:\\Users\\matse\\OneDrive\\Monamodi_AI_Projects\\DemoDS";

const ACTIVE_FORECAST_FILE = path.join(
  DATA_DIRECTORY,
  "MLOutputs",
  "forecasts_epi_generated.xlsx"
);

const HISTORY_DIRECTORY = path.join(
  DATA_DIRECTORY,
  "MLOutputs",
  "ForecastHistory"
);

const TIME_ZONE = "Africa/Johannesburg";
const HISTORY_MONTHS = 12;

export interface MLForecastHistoryRecord {
  Month: string;
  FileName: string;
  FilePath: string;
  ArchivedAt: string;
  FileSizeBytes: number;
}

export interface MLForecastHistoryResult {
  TotalArchivedMonths: number;
  AvailableDownloadMonths: number;
  Records: MLForecastHistoryRecord[];
}

function getSouthAfricanDateParts(
  date: Date = new Date()
): {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
} {
  const formatter = new Intl.DateTimeFormat(
    "en-GB",
    {
      timeZone: TIME_ZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }
  );

  const parts = formatter.formatToParts(date);
  const values: Record<string, string> = {};

  for (const part of parts) {
    if (part.type !== "literal") {
      values[part.type] = part.value;
    }
  }

  return {
    year: Number(values.year),
    month: Number(values.month),
    day: Number(values.day),
    hour: Number(values.hour),
    minute: Number(values.minute),
  };
}

function getLastDayOfMonth(
  year: number,
  month: number
): number {
  return new Date(
    Date.UTC(year, month, 0)
  ).getUTCDate();
}

function formatMonth(
  year: number,
  month: number
): string {
  return `${year}-${String(month).padStart(2, "0")}`;
}

function getArchiveFilePath(
  month: string
): string {
  return path.join(
    HISTORY_DIRECTORY,
    `EPI_Forecast_History_${month}.xlsx`
  );
}

function ensureHistoryDirectory(): void {
  fs.mkdirSync(HISTORY_DIRECTORY, {
    recursive: true,
  });
}

function isMonthlyArchiveTime(
  date: Date
): boolean {
  const current = getSouthAfricanDateParts(date);

  return (
    current.day ===
      getLastDayOfMonth(
        current.year,
        current.month
      ) &&
    current.hour === 23 &&
    current.minute === 59
  );
}

function getPreviousTwelveMonths(
  now: Date = new Date()
): string[] {
  const current = getSouthAfricanDateParts(now);

  const months: string[] = [];

  for (
    let index = 1;
    index <= HISTORY_MONTHS;
    index++
  ) {
    const date = new Date(
      Date.UTC(
        current.year,
        current.month - 1 - index,
        1
      )
    );

    months.push(
      date.toISOString().slice(0, 7)
    );
  }

  return months;
}

function getArchiveRecords(): MLForecastHistoryRecord[] {
  ensureHistoryDirectory();

  const records: MLForecastHistoryRecord[] = [];

  for (const fileName of fs.readdirSync(
    HISTORY_DIRECTORY
  )) {
    const match = fileName.match(
      /^EPI_Forecast_History_(\d{4}-\d{2})\.xlsx$/
    );

    if (!match) {
      continue;
    }

    const month = match[1];
    const filePath = path.join(
      HISTORY_DIRECTORY,
      fileName
    );

    const stats = fs.statSync(filePath);

    if (!stats.isFile()) {
      continue;
    }

    records.push({
      Month: month,
      FileName: fileName,
      FilePath: filePath,
      ArchivedAt: stats.mtime.toISOString(),
      FileSizeBytes: stats.size,
    });
  }

  return records.sort(
    (a, b) =>
      b.Month.localeCompare(a.Month)
  );
}

export function getLastTwelveMonthsForecastHistory():
  MLForecastHistoryRecord[] {
  const allowedMonths = new Set(
    getPreviousTwelveMonths()
  );

  return getArchiveRecords().filter(
    (record) =>
      allowedMonths.has(record.Month)
  );
}

export function getMLForecastHistory(): MLForecastHistoryResult {
  const allRecords = getArchiveRecords();
  const rollingRecords =
    getLastTwelveMonthsForecastHistory();

  return {
    TotalArchivedMonths: allRecords.length,
    AvailableDownloadMonths:
      rollingRecords.length,
    Records: rollingRecords,
  };
}

export function getForecastHistoryFile(
  month: string
): string | null {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
    return null;
  }

  const allowedMonths = new Set(
    getPreviousTwelveMonths()
  );

  if (!allowedMonths.has(month)) {
    return null;
  }

  const filePath = getArchiveFilePath(month);

  return fs.existsSync(filePath)
    ? filePath
    : null;
}

export interface MonthlyArchiveResult {
  Success: boolean;
  Archived: boolean;
  Message: string;
  Month: string;
  FilePath: string | null;
  ArchivedAt: string | null;
}

export function archiveMonthlyForecast(
  now: Date = new Date()
): MonthlyArchiveResult {
  const current = getSouthAfricanDateParts(now);
  const month = formatMonth(
    current.year,
    current.month
  );

  if (!isMonthlyArchiveTime(now)) {
    return {
      Success: true,
      Archived: false,
      Message:
        "Monthly archive is only permitted on the last day of the month at 23:59 South African time.",
      Month: month,
      FilePath: null,
      ArchivedAt: null,
    };
  }

  ensureHistoryDirectory();

  if (!fs.existsSync(ACTIVE_FORECAST_FILE)) {
    throw new Error(
      `Active forecast file not found: ${ACTIVE_FORECAST_FILE}`
    );
  }

  const filePath = getArchiveFilePath(month);

  if (fs.existsSync(filePath)) {
    return {
      Success: true,
      Archived: false,
      Message:
        `Forecast history for ${month} already exists.`,
      Month: month,
      FilePath: filePath,
      ArchivedAt: null,
    };
  }

  try {
    fs.copyFileSync(
      ACTIVE_FORECAST_FILE,
      filePath,
      fs.constants.COPYFILE_EXCL
    );
  } catch (error) {
    if (
      error instanceof Error &&
      "code" in error &&
      error.code === "EEXIST"
    ) {
      return {
        Success: true,
        Archived: false,
        Message:
          `Forecast history for ${month} already exists.`,
        Month: month,
        FilePath: filePath,
        ArchivedAt: null,
      };
    }

    throw error;
  }

  const archivedAt = now.toISOString();

  return {
    Success: true,
    Archived: true,
    Message:
      `Monthly forecast archived successfully for ${month}.`,
    Month: month,
    FilePath: filePath,
    ArchivedAt: archivedAt,
  };
}