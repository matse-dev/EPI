import { loadTariffs } from "../loaders/tariffsLoader";

export interface TariffRecord {
  TariffCode: string;
  TariffName: string;
  CustomerSegment: string;
  FixedCharge: number | string;
  EnergyChargePerKWh: number | string;
  DemandChargePerKW: number | string;
  NetworkCharge: number | string;
  ServiceCharge: number | string;
  EffectiveDate: string | number | Date;
  Status: string;

  EffectiveEndDate?: string | number | Date;
  TariffVersion?: string;
  TariffType?: string;
  Currency?: string;
  Source?: string;
}

function toNumber(value: unknown): number | null {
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
            .replace(/\s/g, "")
            .replace(",", ".")
        );

  return Number.isFinite(number) ? number : null;
}

function toDate(value: unknown): string | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime())
      ? null
      : value.toISOString().slice(0, 10);
  }

  if (typeof value === "number") {
    const date = new Date(
      Math.round((value - 25569) * 86400000)
    );

    return Number.isNaN(date.getTime())
      ? null
      : date.toISOString().slice(0, 10);
  }

  if (typeof value !== "string") {
    return null;
  }

  const text = value.trim();

  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    return null;
  }

  const date = new Date(`${text}T00:00:00Z`);

  return !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === text
    ? text
    : null;
}

function isValidRate(tariff: TariffRecord): boolean {
  const rate = toNumber(tariff.EnergyChargePerKWh);

  return rate !== null && rate >= 0;
}

function isApplicable(
  tariff: TariffRecord,
  reportingDate: string
): boolean {
  const start = toDate(tariff.EffectiveDate);

  if (!start || start > reportingDate) {
    return false;
  }

  const end = toDate(tariff.EffectiveEndDate);

  if (end && reportingDate > end) {
    return false;
  }

  return isValidRate(tariff);
}

async function getAllTariffs(): Promise<TariffRecord[]> {
  return (await loadTariffs()) as TariffRecord[];
}

// Select applicable tariffs for a reporting date.
// Defaults to today's date.
export async function getTariffsForPeriod(
  reportingDate: string = new Date()
    .toISOString()
    .slice(0, 10)
): Promise<TariffRecord[]> {
  const tariffs = await getAllTariffs();

  const date = toDate(reportingDate);

  if (!date) {
    return [];
  }

  const selected = new Map<string, TariffRecord>();

  for (const tariff of tariffs) {
    if (!isApplicable(tariff, date)) {
      continue;
    }

    const code = String(tariff.TariffCode ?? "").trim();

    if (!code) {
      continue;
    }

    const existing = selected.get(code);

    if (!existing) {
      selected.set(code, tariff);
      continue;
    }

    const existingDate =
      toDate(existing.EffectiveDate) ?? "";

    const currentDate =
      toDate(tariff.EffectiveDate) ?? "";

    // Prefer the most recent applicable tariff version.
    if (currentDate > existingDate) {
      selected.set(code, tariff);
    }
  }

  return [...selected.values()];
}

// Find a specific tariff for a historical reading date.
export async function getTariffForReading(
  tariffCode: string,
  readingDate: string
): Promise<TariffRecord | null> {
  const tariffs = await getTariffsForPeriod(readingDate);

  return (
    tariffs.find(
      (tariff) =>
        tariff.TariffCode === tariffCode
    ) ?? null
  );
}

// TARIFF INTELLIGENCE
export async function getTariffIntelligence(
  reportingDate?: string
) {
  const allTariffs = await getAllTariffs();

  const tariffs = await getTariffsForPeriod(
    reportingDate
  );

  const activeTariffs = tariffs.filter(
    (tariff) =>
      String(tariff.Status).toLowerCase() === "active"
  ).length;

  const segments = new Set(
    tariffs
      .map((tariff) => tariff.CustomerSegment)
      .filter(Boolean)
  ).size;

  const rates = tariffs
    .map((tariff) =>
      toNumber(tariff.EnergyChargePerKWh)
    )
    .filter(
      (rate): rate is number =>
        rate !== null && rate >= 0
    );

  const averageEnergyRate =
    rates.length > 0
      ? rates.reduce(
          (sum, rate) => sum + rate,
          0
        ) / rates.length
      : 0;

  return {
    tariffCount: tariffs.length,
    activeTariffs,
    segments,
    averageEnergyRate,
    tariffs,

    historicalRecordCount: allTariffs.length,
    reportingDate:
      reportingDate ??
      new Date().toISOString().slice(0, 10),
  };
}

// TARIFF IMPACT BY CUSTOMER SEGMENT
export async function getTariffImpactData(
  reportingDate?: string
) {
  const tariffs = await getTariffsForPeriod(
    reportingDate
  );

  const grouped: Record<string, number[]> = {};

  for (const tariff of tariffs) {
    const segment =
      tariff.CustomerSegment || "Unknown";

    const rate = toNumber(
      tariff.EnergyChargePerKWh
    );

    if (rate === null || rate < 0) {
      continue;
    }

    if (!grouped[segment]) {
      grouped[segment] = [];
    }

    grouped[segment].push(rate);
  }

  return Object.entries(grouped).map(
    ([category, values]) => ({
      category,
      impact:
        values.reduce(
          (sum, value) => sum + value,
          0
        ) / values.length,
    })
  );
}