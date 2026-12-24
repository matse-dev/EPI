import * as XLSX from "xlsx";
import fs from "fs";

export interface HistoricalConsumptionRecord {
  ReadingDateTime: string;
  CustomerID: string;
  MeterID: string;
  TransformerID: string;
  Province: string;
  Town: string;
  TariffCode: string;
  kWh: number;
  DemandKW: number;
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

export async function loadHistoricalConsumption(): Promise<
  DailyHistoricalConsumption[]
> {
  if (cachedDailyConsumption) {
    return cachedDailyConsumption;
  }

  const filePath =
  "C:\\Users\\matse\\OneDrive\\Monamodi_AI_Projects\\DemoDS\\MLTrainingData\\historical_consumption.xlsx";
  
  const buffer = fs.readFileSync(filePath);

  const workbook = XLSX.read(buffer, {
    type: "buffer",
  });

  const worksheet =
    workbook.Sheets[workbook.SheetNames[0]];

  const records =
    XLSX.utils.sheet_to_json<HistoricalConsumptionRecord>(
      worksheet
    );

  const dailyMap = new Map<
    string,
    DailyHistoricalConsumption
  >();

  for (const record of records) {
    const date = String(record.ReadingDateTime).slice(0, 10);

    const key = [
      date,
      record.TransformerID,
      record.Province,
      record.Town,
      record.TariffCode,
    ].join("|");

    const existing = dailyMap.get(key);

    if (existing) {
      existing.TotalKWh += Number(record.kWh) || 0;

      existing.AverageDemandKW +=
        Number(record.DemandKW) || 0;

      existing.ReadingCount += 1;
    } else {
      dailyMap.set(key, {
        Date: date,
        TransformerID: record.TransformerID,
        Province: record.Province,
        Town: record.Town,
        TariffCode: record.TariffCode,
        TotalKWh: Number(record.kWh) || 0,
        AverageDemandKW: Number(record.DemandKW) || 0,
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

  return cachedDailyConsumption;
}