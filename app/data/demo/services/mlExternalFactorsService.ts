import {
  getMLWeatherConsumptionData,
  MLWeatherConsumptionRecord,
} from "./mlWeatherIntegrationService";

import { loadGDP } from "../loaders/gdpLoader";
import { loadInflation } from "../loaders/inflationLoader";
import { loadPopulation } from "../loaders/populationLoader";
import { loadSocioeconomic } from "../loaders/socioeconomicLoader";
import { loadTariffs } from "../loaders/tariffsLoader";

type DataRow = Record<string, unknown>;

export type TimingStatus =
  | "VERIFIED"
  | "UNVERIFIED"
  | "FUTURE_DATA"
  | "UNMATCHED";

export interface MLExternalFactorsRecord
  extends MLWeatherConsumptionRecord {
  GDPGrowthPct: number | null;

  CPI: number | null;
  InflationRate: number | null;
  PPI: number | null;
  RepoRate: number | null;

  Population: number | null;
  PopulationGrowthRate: number | null;
  Households: number | null;
  UrbanisationRate: number | null;

  UnemploymentRate: number | null;
  ExpandedUnemploymentRate: number | null;
  EmployedPersons: number | null;

  LabourUnderutilisationLU3: number | null;
  ManufacturingEmployment: number | null;

  TariffName: string | null;
  CustomerSegment: string | null;
  TariffVersion: string | null;

  EnergyChargePerKWh: number | null;
  DemandChargePerKW: number | null;
  FixedCharge: number | null;
  NetworkCharge: number | null;
  ServiceCharge: number | null;

  TariffMatched: boolean;
  TariffPriceVerified: boolean;

  GDPMatched: boolean;
  InflationMatched: boolean;
  PopulationMatched: boolean;
  SocioeconomicMatched: boolean;

  PopulationMatchStatus:
    | "MATCHED"
    | "DUPLICATE"
    | "UNMATCHED";

  SocioeconomicMatchLevel:
    | "EXACT_QUARTER"
    | "LATEST_AVAILABLE"
    | "UNMATCHED";

  SocioeconomicReferencePeriod: string | null;

  GDPTimingStatus: TimingStatus;
  InflationTimingStatus: TimingStatus;
  PopulationTimingStatus: TimingStatus;
  SocioeconomicTimingStatus: TimingStatus;
  TariffTimingStatus: TimingStatus;

  ExternalFactorsTimingVerified: boolean;
}

function text(value: unknown): string {
  return String(value ?? "").trim();
}

function normalise(value: unknown): string {
  return text(value)
    .toLowerCase()
    .replace(/\s+/g, " ");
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

  let valueText = text(value)
    .replace(/\s/g, "")
    .replace(/%/g, "");

  if (valueText.includes(",")) {
    valueText = valueText
      .replace(/\./g, "")
      .replace(",", ".");
  }

  const result = Number(valueText);

  return Number.isFinite(result) ? result : null;
}

function key(...values: unknown[]): string {
  return values.map(normalise).join("|");
}

function dateString(value: unknown): string {
  if (value instanceof Date) {
    return [
      value.getFullYear(),
      String(value.getMonth() + 1).padStart(2, "0"),
      String(value.getDate()).padStart(2, "0"),
    ].join("-");
  }

  if (typeof value === "number") {
    const parsed = new Date(
      Date.UTC(1899, 11, 30) +
        Math.floor(value) * 86400000
    );

    return parsed.toISOString().slice(0, 10);
  }

  return text(value).slice(0, 10);
}

function quarterFromDate(date: string): string {
  const month = Number(date.slice(5, 7));

  if (month < 1 || month > 12) {
    return "";
  }

  return `Q${Math.ceil(month / 3)}`;
}

function quarterNumber(value: unknown): number {
  const match = text(value)
    .toUpperCase()
    .match(/^Q([1-4])$/);

  return match ? Number(match[1]) : 0;
}

function periodIndex(
  year: unknown,
  quarter: unknown
): number {
  const y = Number(year);
  const q = quarterNumber(quarter);

  if (!Number.isInteger(y) || !q) {
    return -1;
  }

  return y * 4 + q;
}

function nullableText(value: unknown): string | null {
  return text(value) || null;
}

function verifiedTariffPrice(
  tariff: DataRow | undefined
): boolean {
  if (!tariff) return false;

  const status = normalise(tariff.Status);
  const tariffType = normalise(tariff.TariffType);

  if (
    status.includes("review") ||
    status.includes("unconfirmed") ||
    tariffType.includes("unconfirmed")
  ) {
    return false;
  }

  return (
    numberOrNull(tariff.EnergyChargePerKWh) !== null
  );
}

function timingStatus(
  record: DataRow | undefined,
  observationDate: string,
  publicationField: string
): TimingStatus {
  if (!record) {
    return "UNMATCHED";
  }

  const publicationDate = dateString(
    record[publicationField]
  );

  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(publicationDate)
  ) {
    return "UNVERIFIED";
  }

  const parsedDate = new Date(
    `${publicationDate}T00:00:00Z`
  );

  if (
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !==
      publicationDate
  ) {
    return "UNVERIFIED";
  }

  return publicationDate <= observationDate
    ? "VERIFIED"
    : "FUTURE_DATA";
}

interface SocioeconomicPeriod {
  period: number;
  year: number;
  quarter: string;
  indicators: Map<string, DataRow>;
}

function getSocioeconomicValue(
  period: SocioeconomicPeriod | undefined,
  indicator: string
): number | null {
  return numberOrNull(
    period?.indicators.get(indicator)?.IndicatorValue
  );
}

export async function getMLExternalFactorsData(): Promise<
  MLExternalFactorsRecord[]
> {
  const [
    consumption,
    gdp,
    inflation,
    population,
    socioeconomic,
    tariffs,
  ] = await Promise.all([
    getMLWeatherConsumptionData(),
    loadGDP(),
    loadInflation(),
    loadPopulation(),
    loadSocioeconomic(),
    loadTariffs(),
  ]);

  const gdpMap = new Map<string, DataRow>();
  const inflationMap = new Map<string, DataRow>();
  const populationMap = new Map<string, DataRow>();

  const duplicatePopulationKeys = new Set<string>();

  const socioeconomicMap = new Map<
    string,
    SocioeconomicPeriod[]
  >();

  const tariffMap = new Map<string, DataRow[]>();

  // GDP
  for (const row of gdp as DataRow[]) {
    if (!text(row.Year) || !text(row.Province)) {
      continue;
    }

    gdpMap.set(
      key(row.Year, row.Province),
      row
    );
  }

  // Inflation
  for (const row of inflation as DataRow[]) {
    if (!text(row.YearMonth)) {
      continue;
    }

    inflationMap.set(
      key(row.YearMonth),
      row
    );
  }

  // Population: duplicate-safe matching
  for (const row of population as DataRow[]) {
    if (
      !text(row.Year) ||
      !text(row.Province) ||
      !text(row.Town)
    ) {
      continue;
    }

    const populationKey = key(
      row.Year,
      row.Province,
      row.Town
    );

    if (duplicatePopulationKeys.has(populationKey)) {
      continue;
    }

    if (populationMap.has(populationKey)) {
      populationMap.delete(populationKey);

      duplicatePopulationKeys.add(
        populationKey
      );

      continue;
    }

    populationMap.set(
      populationKey,
      row
    );
  }

  // Socioeconomic
  for (const row of socioeconomic as DataRow[]) {
    if (
      normalise(row.GeographyLevel) !== "province" ||
      normalise(row.DataStatus) !== "published"
    ) {
      continue;
    }

    const province = normalise(row.Province);
    const indicator = normalise(row.IndicatorCode);

    const year = Number(row.Year);
    const quarter = text(row.Quarter).toUpperCase();

    const period = periodIndex(year, quarter);

    if (
      !province ||
      !indicator ||
      period < 0 ||
      numberOrNull(row.IndicatorValue) === null
    ) {
      continue;
    }

    if (!socioeconomicMap.has(province)) {
      socioeconomicMap.set(province, []);
    }

    const periods = socioeconomicMap.get(
      province
    )!;

    let existing = periods.find(
      (item) => item.period === period
    );

    if (!existing) {
      existing = {
        period,
        year,
        quarter,
        indicators: new Map<string, DataRow>(),
      };

      periods.push(existing);
    }

    existing.indicators.set(
      indicator,
      row
    );
  }

  for (const periods of socioeconomicMap.values()) {
    periods.sort(
      (a, b) => a.period - b.period
    );
  }

  // Tariffs
  for (const row of tariffs as DataRow[]) {
    const code = normalise(row.TariffCode);

    if (!code) continue;

    if (!tariffMap.has(code)) {
      tariffMap.set(code, []);
    }

    tariffMap.get(code)!.push(row);
  }

  return consumption.map((record) => {
    const date = record.Date;

    const year = date.slice(0, 4);
    const yearMonth = date.slice(0, 7);
    const quarter = quarterFromDate(date);

    const gdpRecord = gdpMap.get(
      key(year, record.Province)
    );

    const inflationRecord = inflationMap.get(
      key(yearMonth)
    );

    // Population matching
    const populationKey = key(
      year,
      record.Province,
      record.Town
    );

    const populationDuplicate =
      duplicatePopulationKeys.has(populationKey);

    const populationRecord =
      populationDuplicate
        ? undefined
        : populationMap.get(populationKey);

    const populationMatchStatus:
      MLExternalFactorsRecord["PopulationMatchStatus"] =
        populationDuplicate
          ? "DUPLICATE"
          : populationRecord
            ? "MATCHED"
            : "UNMATCHED";

    // Socioeconomic matching
    const currentPeriod = periodIndex(
      year,
      quarter
    );

    const provincePeriods =
      socioeconomicMap.get(
        normalise(record.Province)
      ) ?? [];

    let selectedPeriod:
      | SocioeconomicPeriod
      | undefined;

    for (const period of provincePeriods) {
      if (period.period <= currentPeriod) {
        selectedPeriod = period;
      } else {
        break;
      }
    }

    const socioeconomicMatchLevel:
      MLExternalFactorsRecord["SocioeconomicMatchLevel"] =
        !selectedPeriod
          ? "UNMATCHED"
          : selectedPeriod.period === currentPeriod
            ? "EXACT_QUARTER"
            : "LATEST_AVAILABLE";

    const socioeconomicReferencePeriod =
      selectedPeriod
        ? `${selectedPeriod.year}-${selectedPeriod.quarter}`
        : null;

    // Tariff matching
    const possibleTariffs =
      tariffMap.get(
        normalise(record.TariffCode)
      ) ?? [];

    const applicableTariffs = possibleTariffs.filter(
      (tariff) => {
        const start = dateString(
          tariff.EffectiveDate
        );

        const end = dateString(
          tariff.EffectiveEndDate
        );

        return (
          start.length === 10 &&
          end.length === 10 &&
          date >= start &&
          date <= end
        );
      }
    );

    const tariff =
      applicableTariffs.length === 1
        ? applicableTariffs[0]
        : undefined;

    const tariffVerified =
      verifiedTariffPrice(tariff);

    // Publication-date verification
    const gdpTiming = timingStatus(
      gdpRecord,
      date,
      "PublicationDate"
    );

    const inflationTiming = timingStatus(
      inflationRecord,
      date,
      "PublicationDate"
    );

    const populationTiming = timingStatus(
      populationRecord,
      date,
      "PublicationDate"
    );

    const socioeconomicTiming =
      selectedPeriod
        ? (() => {
            const statuses = Array.from(
              selectedPeriod.indicators.values()
            ).map((row) =>
              timingStatus(
                row,
                date,
                "PublicationDate"
              )
            );

            if (statuses.includes("FUTURE_DATA")) {
              return "FUTURE_DATA" as TimingStatus;
            }

            if (
              statuses.length > 0 &&
              statuses.every(
                (status) => status === "VERIFIED"
              )
            ) {
              return "VERIFIED" as TimingStatus;
            }

            return "UNVERIFIED" as TimingStatus;
          })()
        : "UNMATCHED" as TimingStatus;

    const tariffTiming = timingStatus(
      tariff,
      date,
      "PublicationDate"
    );

    const externalFactorsTimingVerified = [
      gdpTiming,
      inflationTiming,
      populationTiming,
      socioeconomicTiming,
      tariffTiming,
    ].every((status) => status === "VERIFIED");

    return {
      ...record,

      GDPGrowthPct: numberOrNull(
        gdpRecord?.GDPGrowthPct
      ),

      CPI: numberOrNull(inflationRecord?.CPI),
      InflationRate: numberOrNull(
        inflationRecord?.InflationRate
      ),
      PPI: numberOrNull(inflationRecord?.PPI),
      RepoRate: numberOrNull(
        inflationRecord?.RepoRate
      ),

      Population: numberOrNull(
        populationRecord?.Population
      ),
      PopulationGrowthRate: numberOrNull(
        populationRecord?.PopulationGrowthRate
      ),
      Households: numberOrNull(
        populationRecord?.Households
      ),
      UrbanisationRate: numberOrNull(
        populationRecord?.UrbanisationRate
      ),

      UnemploymentRate: getSocioeconomicValue(
        selectedPeriod,
        "unemployment_rate"
      ),
      ExpandedUnemploymentRate:
        getSocioeconomicValue(
          selectedPeriod,
          "expanded_unemployment_rate"
        ),
      EmployedPersons: getSocioeconomicValue(
        selectedPeriod,
        "employed_persons"
      ),
      LabourUnderutilisationLU3:
        getSocioeconomicValue(
          selectedPeriod,
          "labour_underutilisation_lu3"
        ),
      ManufacturingEmployment:
        getSocioeconomicValue(
          selectedPeriod,
          "manufacturing_employment"
        ),

      TariffName: nullableText(tariff?.TariffName),
      CustomerSegment: nullableText(
        tariff?.CustomerSegment
      ),
      TariffVersion: nullableText(
        tariff?.TariffVersion
      ),

      EnergyChargePerKWh: tariffVerified
        ? numberOrNull(tariff?.EnergyChargePerKWh)
        : null,
      DemandChargePerKW: tariffVerified
        ? numberOrNull(tariff?.DemandChargePerKW)
        : null,
      FixedCharge: tariffVerified
        ? numberOrNull(tariff?.FixedCharge)
        : null,
      NetworkCharge: tariffVerified
        ? numberOrNull(tariff?.NetworkCharge)
        : null,
      ServiceCharge: tariffVerified
        ? numberOrNull(tariff?.ServiceCharge)
        : null,

      TariffMatched: Boolean(tariff),
      TariffPriceVerified: tariffVerified,

      GDPMatched: Boolean(gdpRecord),
      InflationMatched: Boolean(inflationRecord),
      PopulationMatched: Boolean(populationRecord),
      SocioeconomicMatched: Boolean(selectedPeriod),

      PopulationMatchStatus: populationMatchStatus,

      SocioeconomicMatchLevel:
        socioeconomicMatchLevel,

      SocioeconomicReferencePeriod:
        socioeconomicReferencePeriod,

      GDPTimingStatus: gdpTiming,
      InflationTimingStatus: inflationTiming,
      PopulationTimingStatus: populationTiming,
      SocioeconomicTimingStatus:
        socioeconomicTiming,
      TariffTimingStatus: tariffTiming,

      ExternalFactorsTimingVerified:
        externalFactorsTimingVerified,
    };
  });
}