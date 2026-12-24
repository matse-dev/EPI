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

  // Indicates that source publication timing
  // has not yet been verified for ML training.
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
    valueText = valueText.replace(/\./g, "");
    valueText = valueText.replace(",", ".");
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
    // Excel date serial number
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

function nullableText(value: unknown): string | null {
  const result = text(value);
  return result || null;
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

  // A tariff with no confirmed energy rate
  // cannot be used for energy revenue calculations.
  return numberOrNull(
    tariff.EnergyChargePerKWh
  ) !== null;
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

  const socioeconomicMap = new Map<
    string,
    Map<string, DataRow>
  >();

  const tariffMap = new Map<string, DataRow[]>();

  // GDP: Year + Province
  for (const row of gdp as DataRow[]) {
    if (
      row.Year === undefined ||
      !text(row.Province)
    ) {
      continue;
    }

    gdpMap.set(
      key(row.Year, row.Province),
      row
    );
  }

  // Inflation: YearMonth
  for (const row of inflation as DataRow[]) {
    if (!text(row.YearMonth)) continue;

    inflationMap.set(
      key(row.YearMonth),
      row
    );
  }

  // Population: Year + Province + Town
  for (const row of population as DataRow[]) {
    if (
      row.Year === undefined ||
      !text(row.Province) ||
      !text(row.Town)
    ) {
      continue;
    }

    populationMap.set(
      key(row.Year, row.Province, row.Town),
      row
    );
  }

  // Socioeconomic: Year + Quarter + Province
  // Preserve separate indicator codes.
  for (const row of socioeconomic as DataRow[]) {
    if (
      row.Year === undefined ||
      !text(row.Quarter) ||
      !text(row.Province) ||
      !text(row.IndicatorCode)
    ) {
      continue;
    }

    // Only use province-level indicators.
    if (normalise(row.GeographyLevel) !== "province") {
      continue;
    }

    const groupKey = key(
      row.Year,
      row.Quarter,
      row.Province
    );

    if (!socioeconomicMap.has(groupKey)) {
      socioeconomicMap.set(
        groupKey,
        new Map<string, DataRow>()
      );
    }

    socioeconomicMap
      .get(groupKey)!
      .set(normalise(row.IndicatorCode), row);
  }

  // Tariffs: group by TariffCode.
  // Effective dates are checked during matching.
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

    const populationRecord = populationMap.get(
      key(year, record.Province, record.Town)
    );

    const socioeconomicRecords =
      socioeconomicMap.get(
        key(year, quarter, record.Province)
      );

    const unemployment =
      socioeconomicRecords?.get(
        "unemployment_rate"
      );

    const expandedUnemployment =
      socioeconomicRecords?.get(
        "expanded_unemployment_rate"
      );

    const employedPersons =
      socioeconomicRecords?.get(
        "employed_persons"
      );

    // Exact tariff code matching only.
    // No assumed mapping from Industrial to IN01.
    const possibleTariffs =
      tariffMap.get(normalise(record.TariffCode)) ?? [];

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

    // Avoid selecting an arbitrary tariff when
    // multiple versions overlap.
    const tariff =
      applicableTariffs.length === 1
        ? applicableTariffs[0]
        : undefined;

    const tariffVerified =
      verifiedTariffPrice(tariff);

    return {
      ...record,

      GDPGrowthPct: numberOrNull(
        gdpRecord?.GDPGrowthPct
      ),

      CPI: numberOrNull(
        inflationRecord?.CPI
      ),

      InflationRate: numberOrNull(
        inflationRecord?.InflationRate
      ),

      PPI: numberOrNull(
        inflationRecord?.PPI
      ),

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

      UnemploymentRate: numberOrNull(
        unemployment?.IndicatorValue
      ),

      ExpandedUnemploymentRate: numberOrNull(
        expandedUnemployment?.IndicatorValue
      ),

      EmployedPersons: numberOrNull(
        employedPersons?.IndicatorValue
      ),

      TariffName: nullableText(
        tariff?.TariffName
      ),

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

      InflationMatched: Boolean(
        inflationRecord
      ),

      PopulationMatched: Boolean(
        populationRecord
      ),

      SocioeconomicMatched: Boolean(
        socioeconomicRecords?.size
      ),

      // Historical publication availability
      // must be checked before model training.
      ExternalFactorsTimingVerified: false,
    };
  });
}