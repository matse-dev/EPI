import "server-only";

import fs from "fs";
import path from "path";
import * as XLSX from "xlsx";

import { loadCustomers } from "../loaders/customersLoader";
import { loadTariffs } from "../loaders/tariffsLoader";

const DATA_DIRECTORY =
  "C:\\Users\\matse\\OneDrive\\Monamodi_AI_Projects\\DemoDS";

const FORECAST_FILE = path.join(
  DATA_DIRECTORY,
  "MLOutputs",
  "ml_future_consumption_forecast.xlsx"
);

// =====================================================
// INTERFACES
// =====================================================

interface ConsumptionForecast {
  ForecastDate: string;
  ForecastYear: number;
  ForecastPeriodStart: string;
  ForecastPeriodEnd: string;

  Province: string;
  Town: string;
  EnergyType: string;

  ForecastKWh: number;
  ForecastQuality: string;
}

interface CustomerRecord {
  CustomerID: string;
  Province: string;
  Town: string;
  TariffCode: string;
  AccountStatus: string;
}

interface TariffRecord {
  TariffCode: string;
  EnergyChargePerKWh: number | string;
  EffectiveDate: string | number | Date;
  EffectiveEndDate?: string | number | Date;
}

export interface MLRevenueForecastRecord {
  ForecastYear: number;
  ForecastMonth: string;

  ForecastPeriodStart: string;
  ForecastPeriodEnd: string;

  Province: string;
  Town: string;

  RevenueForecast: number;

  ForecastConsumptionKWh: number;
  AllocatedConsumptionKWh: number;

  CustomerCount: number;
  MatchedCustomerCount: number;

  Method: string;
  TariffBasis: string;
  HistoricalMonths: number;

  DataOrigin: string;
}

export interface MLRevenueForecastResult {
  Records: MLRevenueForecastRecord[];

  TotalRevenueForecast: number;
  TotalForecastConsumptionKWh: number;
  TotalAllocatedConsumptionKWh: number;

  ForecastYears: number;

  ExcludedTariffCodes: string[];
  Warnings: string[];
}

interface TariffAllocation {
  TariffCode: string;
  CustomerCount: number;
  EnergyRate: number;
}

interface CustomerGroup {
  Province: string;
  Town: string;
  TotalCustomers: number;
  TariffCounts: Map<string, number>;
}

interface TariffRate {
  Rate: number;
  EffectiveDate: string;
  EffectiveEndDate: string;
}

interface AnnualConsumptionGroup {
  ForecastYear: number;

  ForecastPeriodStart: string;
  ForecastPeriodEnd: string;

  Province: string;
  Town: string;

  ConsumptionKWh: number;
}

// =====================================================
// CONSTANTS
// =====================================================

const EXCLUDED_TARIFF_CODES = new Set([
  "MU01",
]);

const METHOD =
  "ML Consumption Forecast × Historical Tariff Allocation";

const TARIFF_BASIS =
  "LATEST_HISTORICAL_RATE_SCENARIO";

const DATA_ORIGIN =
  "ML_CONSUMPTION_DERIVED_SCENARIO";

// =====================================================
// UTILITIES
// =====================================================

function normalise(value: unknown): string {
  return String(value ?? "")
    .trim()
    .toLowerCase();
}

function text(value: unknown): string {
  return String(value ?? "").trim();
}

function numberValue(value: unknown): number | null {
  if (
    value === null ||
    value === undefined ||
    text(value) === ""
  ) {
    return null;
  }

  const result = Number(
    text(value).replace(",", ".")
  );

  return Number.isFinite(result) && result >= 0
    ? result
    : null;
}

function dateOnly(value: unknown): string {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) {
      return "";
    }

    return value.toISOString().slice(0, 10);
  }

  if (typeof value === "number") {
    const parsed = XLSX.SSF.parse_date_code(value);

    if (!parsed) {
      return "";
    }

    return [
      parsed.y,
      String(parsed.m).padStart(2, "0"),
      String(parsed.d).padStart(2, "0"),
    ].join("-");
  }

  return text(value).slice(0, 10);
}

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value
    .split("-")
    .map(Number);

  const parsed = new Date(
    Date.UTC(year, month - 1, day)
  );

  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

function locationKey(
  province: string,
  town: string
): string {
  return JSON.stringify([
    normalise(province),
    normalise(town),
  ]);
}

function tariffKey(value: unknown): string {
  return text(value).toUpperCase();
}

function roundValue(
  value: number,
  decimals: number
): number {
  return Number(value.toFixed(decimals));
}

// =====================================================
// LOAD ANNUAL ML CONSUMPTION FORECASTS
// =====================================================

function loadApprovedConsumptionForecasts():
  ConsumptionForecast[] {

  if (!fs.existsSync(FORECAST_FILE)) {
    throw new Error(
      "ML consumption forecast file not found. Generate ML forecasts first."
    );
  }

  const workbook = XLSX.read(
    fs.readFileSync(FORECAST_FILE),
    {
      type: "buffer",
      cellDates: true,
    }
  );

  const worksheet =
    workbook.Sheets["ConsumptionForecast"];

  if (!worksheet) {
    throw new Error(
      "ConsumptionForecast worksheet not found."
    );
  }

  const rows = XLSX.utils.sheet_to_json<
    Record<string, unknown>
  >(worksheet, {
    defval: null,
  });

  const forecasts = rows
    .filter((row) => {
      const energyType = normalise(
        row.EnergyType
      );

      const quality = normalise(
        row.ForecastQuality
      );

      return (
        energyType === "consumption" &&
        quality === "observed_history"
      );
    })
    .map((row): ConsumptionForecast => ({
      ForecastDate: dateOnly(
        row.ForecastDate
      ),

      ForecastYear: Number(
        row.ForecastYear
      ),

      ForecastPeriodStart: dateOnly(
        row.ForecastPeriodStart
      ),

      ForecastPeriodEnd: dateOnly(
        row.ForecastPeriodEnd
      ),

      Province: text(
        row.Province
      ),

      Town: text(
        row.Town
      ),

      EnergyType: text(
        row.EnergyType
      ),

      ForecastKWh:
        numberValue(row.ForecastKWh) ?? -1,

      ForecastQuality: text(
        row.ForecastQuality
      ),
    }))
    .filter((row) => {
      return (
        Number.isInteger(row.ForecastYear) &&
        row.ForecastYear >= 1 &&
        row.ForecastYear <= 5 &&
        isValidDate(row.ForecastDate) &&
        isValidDate(row.ForecastPeriodStart) &&
        isValidDate(row.ForecastPeriodEnd) &&
        row.Province !== "" &&
        row.Town !== "" &&
        row.ForecastKWh >= 0
      );
    });

  if (forecasts.length === 0) {
    throw new Error(
      "No eligible annual ML consumption forecasts found."
    );
  }

  return forecasts;
}

// =====================================================
// GROUP ACTIVE CUSTOMERS
// =====================================================

function groupCustomers(
  customers: CustomerRecord[]
): Map<string, CustomerGroup> {

  const groups = new Map<
    string,
    CustomerGroup
  >();

  const seenCustomers = new Set<string>();

  for (const customer of customers) {
    const customerID = text(
      customer.CustomerID
    );

    if (
      !customerID ||
      seenCustomers.has(customerID)
    ) {
      continue;
    }

    seenCustomers.add(customerID);

    if (
      normalise(customer.AccountStatus) !==
      "active"
    ) {
      continue;
    }

    const province = text(
      customer.Province
    );

    const town = text(
      customer.Town
    );

    const tariffCode = tariffKey(
      customer.TariffCode
    );

    if (!province || !town) {
      continue;
    }

    const key = locationKey(
      province,
      town
    );

    if (!groups.has(key)) {
      groups.set(key, {
        Province: province,
        Town: town,
        TotalCustomers: 0,
        TariffCounts: new Map(),
      });
    }

    const group = groups.get(key)!;

    group.TotalCustomers++;

    if (tariffCode) {
      group.TariffCounts.set(
        tariffCode,
        (group.TariffCounts.get(tariffCode) ?? 0) + 1
      );
    }
  }

  return groups;
}

// =====================================================
// LATEST AVAILABLE HISTORICAL TARIFF RATES
// =====================================================

function buildLatestTariffRates(
  tariffs: TariffRecord[]
): Map<string, TariffRate> {

  const rates = new Map<
    string,
    TariffRate
  >();

  const today = new Date()
    .toISOString()
    .slice(0, 10);

  for (const tariff of tariffs) {
    const code = tariffKey(
      tariff.TariffCode
    );

    const rate = numberValue(
      tariff.EnergyChargePerKWh
    );

    const effectiveDate = dateOnly(
      tariff.EffectiveDate
    );

    const effectiveEndDate = dateOnly(
      tariff.EffectiveEndDate
    );

    if (
      !code ||
      rate === null ||
      !isValidDate(effectiveDate) ||
      effectiveDate > today
    ) {
      continue;
    }

    // Use the latest historical tariff rate.
    // Expired rates are permitted for the
    // synthetic demonstration scenario.
    //
    // This does NOT mean the tariff is
    // currently approved or applicable.

    const existing = rates.get(code);

    if (
      !existing ||
      effectiveDate > existing.EffectiveDate
    ) {
      rates.set(code, {
        Rate: rate,
        EffectiveDate: effectiveDate,
        EffectiveEndDate: effectiveEndDate,
      });
    }
  }

  return rates;
}

// =====================================================
// TARIFF ALLOCATION
// =====================================================

function getTariffAllocations(
  group: CustomerGroup,
  rates: Map<string, TariffRate>
): TariffAllocation[] {

  const allocations: TariffAllocation[] = [];

  for (const [
    tariffCode,
    customerCount,
  ] of group.TariffCounts) {

    if (
      EXCLUDED_TARIFF_CODES.has(tariffCode)
    ) {
      continue;
    }

    const tariff = rates.get(
      tariffCode
    );

    if (!tariff) {
      continue;
    }

    allocations.push({
      TariffCode: tariffCode,
      CustomerCount: customerCount,
      EnergyRate: tariff.Rate,
    });
  }

  return allocations;
}

// =====================================================
// ANNUAL CONSUMPTION AGGREGATION
// =====================================================

function groupAnnualForecasts(
  forecasts: ConsumptionForecast[]
): Map<string, AnnualConsumptionGroup> {

  const groups = new Map<
    string,
    AnnualConsumptionGroup
  >();

  for (const forecast of forecasts) {
    const key = JSON.stringify([
      forecast.ForecastYear,
      normalise(forecast.Province),
      normalise(forecast.Town),
    ]);

    if (!groups.has(key)) {
      groups.set(key, {
        ForecastYear:
          forecast.ForecastYear,

        ForecastPeriodStart:
          forecast.ForecastPeriodStart,

        ForecastPeriodEnd:
          forecast.ForecastPeriodEnd,

        Province:
          forecast.Province,

        Town:
          forecast.Town,

        ConsumptionKWh:
          0,
      });
    }

    const group = groups.get(key)!;

    group.ConsumptionKWh +=
      forecast.ForecastKWh;
  }

  return groups;
}

// =====================================================
// MAIN ML REVENUE FORECAST SERVICE
// =====================================================

export async function getMLRevenueForecast():
  Promise<MLRevenueForecastResult> {

  const [forecasts, customers, tariffs] =
    await Promise.all([
      Promise.resolve(
        loadApprovedConsumptionForecasts()
      ),
      loadCustomers(),
      loadTariffs(),
    ]);

  const customerGroups = groupCustomers(
    customers as CustomerRecord[]
  );

  const tariffRates = buildLatestTariffRates(
    tariffs as TariffRecord[]
  );

  const annualGroups =
    groupAnnualForecasts(forecasts);

  const records: MLRevenueForecastRecord[] = [];

  let totalConsumption = 0;
  let totalAllocatedConsumption = 0;

  const warnings = new Set<string>();

  warnings.add(
    "Revenue is an indicative scenario, not a separately trained ML revenue prediction."
  );

  warnings.add(
    "Latest available historical tariff rates are held constant, including expired synthetic rates. Future approved tariff rates are not assumed."
  );

  warnings.add(
    "Consumption is allocated using active customer counts, not measured consumption shares."
  );

  warnings.add(
    "Only energy charges are included. Fixed, demand, network, service charges and taxes are excluded."
  );

  warnings.add(
    "MU01 is excluded pending confirmation of its tariff definition."
  );

  // ===================================================
  // CALCULATE ANNUAL REVENUE
  // ===================================================

  for (const group of annualGroups.values()) {
    totalConsumption +=
      group.ConsumptionKWh;

    const customerGroup = customerGroups.get(
      locationKey(
        group.Province,
        group.Town
      )
    );

    if (
      !customerGroup ||
      customerGroup.TotalCustomers === 0
    ) {
      warnings.add(
        `No active customer allocation for ${group.Province}/${group.Town}.`
      );

      continue;
    }

    const allocations = getTariffAllocations(
      customerGroup,
      tariffRates
    );

    if (allocations.length === 0) {
      warnings.add(
        `No eligible tariff allocation for ${group.Province}/${group.Town}.`
      );

      continue;
    }

    let revenue = 0;
    let allocatedKWh = 0;
    let matchedCustomers = 0;

    for (const allocation of allocations) {
      const share =
        allocation.CustomerCount /
        customerGroup.TotalCustomers;

      const consumptionKWh =
        group.ConsumptionKWh * share;

      revenue +=
        consumptionKWh *
        allocation.EnergyRate;

      allocatedKWh +=
        consumptionKWh;

      matchedCustomers +=
        allocation.CustomerCount;
    }

    totalAllocatedConsumption +=
      allocatedKWh;

    records.push({
      ForecastYear:
        group.ForecastYear,

      ForecastMonth:
        group.ForecastPeriodStart.slice(0, 7),

      ForecastPeriodStart:
        group.ForecastPeriodStart,

      ForecastPeriodEnd:
        group.ForecastPeriodEnd,

      Province:
        group.Province,

      Town:
        group.Town,

      RevenueForecast:
        roundValue(revenue, 2),

      ForecastConsumptionKWh:
        roundValue(
          group.ConsumptionKWh,
          4
        ),

      AllocatedConsumptionKWh:
        roundValue(
          allocatedKWh,
          4
        ),

      CustomerCount:
        customerGroup.TotalCustomers,

      MatchedCustomerCount:
        matchedCustomers,

      Method:
        METHOD,

      TariffBasis:
        TARIFF_BASIS,

      HistoricalMonths:
        0,

      DataOrigin:
        DATA_ORIGIN,
    });
  }

  // ===================================================
  // SORT RESULTS
  // ===================================================

  records.sort(
    (a, b) =>
      a.ForecastYear - b.ForecastYear ||
      a.Province.localeCompare(
        b.Province
      ) ||
      a.Town.localeCompare(
        b.Town
      )
  );

  const forecastYears = new Set(
    forecasts.map(
      (record) => record.ForecastYear
    )
  ).size;

  // ===================================================
  // FINAL RESPONSE
  // ===================================================

  return {
    Records: records,

    TotalRevenueForecast:
      roundValue(
        records.reduce(
          (sum, row) =>
            sum + row.RevenueForecast,
          0
        ),
        2
      ),

    TotalForecastConsumptionKWh:
      roundValue(
        totalConsumption,
        4
      ),

    TotalAllocatedConsumptionKWh:
      roundValue(
        totalAllocatedConsumption,
        4
      ),

    ForecastYears:
      forecastYears,

    ExcludedTariffCodes:
      [...EXCLUDED_TARIFF_CODES],

    Warnings:
      [...warnings],
  };
}