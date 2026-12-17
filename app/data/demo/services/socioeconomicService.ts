import { loadSocioeconomic } from "../loaders/socioeconomicLoader";

export interface SocioeconomicRecord {
  province: string;
  municipality: string;
  year: number;
  quarter: string;
  indicatorCode: string;
  lsmGroup: number | null;
  value: number;
  unit: string;
  geographyLevel: string;
}

function parseNumber(value: unknown): number {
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

export async function getSocioeconomicIntelligence() {
  const rawData = (await loadSocioeconomic()) as Record<
    string,
    unknown
  >[];

  const records: SocioeconomicRecord[] = rawData
    .map(
      (row): SocioeconomicRecord => ({
        province: String(row.Province ?? "").trim(),
        municipality: String(row.Municipality ?? "").trim(),
        year: Number(row.Year),
        quarter: String(row.Quarter ?? "Annual"),
        indicatorCode: String(
          row.IndicatorCode ?? ""
        ).trim(),
        lsmGroup:
          row.LSMGroup === null ||
          row.LSMGroup === undefined ||
          row.LSMGroup === ""
            ? null
            : parseNumber(row.LSMGroup),
        value: parseNumber(row.IndicatorValue),
        unit: String(row.Unit ?? ""),
        geographyLevel: String(
          row.GeographyLevel ?? ""
        ).trim(),
      })
    )
    .filter(
      (row) =>
        Number.isFinite(row.year) &&
        Number.isFinite(row.value) &&
        row.indicatorCode !== ""
    );

  const indicators = Array.from(
    new Set(records.map((row) => row.indicatorCode))
  ).sort();

  const provinces = Array.from(
    new Set(
      records
        .filter(
          (row) => row.geographyLevel === "Province"
        )
        .map((row) => row.province)
    )
  ).sort();

  const years = Array.from(
    new Set(records.map((row) => row.year))
  ).sort((a, b) => a - b);

  const lsmData = records
    .filter(
      (row) =>
        row.indicatorCode === "LSM_ADULT_SHARE" &&
        row.lsmGroup !== null
    )
    .sort(
      (a, b) =>
        a.year - b.year ||
        (a.lsmGroup ?? 0) - (b.lsmGroup ?? 0)
    );

  const unemploymentData = records.filter(
    (row) =>
      row.indicatorCode === "UNEMPLOYMENT_RATE" &&
      row.geographyLevel === "Province"
  );

  // Diagnostic: identify provinces reaching the service
  console.log(
    "SOCIOECONOMIC PROVINCES:",
    [
      ...new Set(
        records
          .filter(
            (row) =>
              row.indicatorCode === "UNEMPLOYMENT_RATE"
          )
          .map(
            (row) =>
              `${row.province} | ${row.geographyLevel}`
          )
      ),
    ]
  );

  console.log(
    "UNEMPLOYMENT RECORDS:",
    unemploymentData.length
  );

  return {
    totalRecords: records.length,
    indicators,
    provinces,
    years,
    lsmData,
    unemploymentData,
    historicalData: records,
  };
}