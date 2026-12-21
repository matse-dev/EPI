import { loadConsumption } from "../loaders/consumptionLoader";
import { loadTariffs } from "../loaders/tariffsLoader";

import {
  filterByProvince,
  filterByTown,
  filterByTransformer,
} from "./filterService";

import type { ConsumptionRecord } from "../loaders/consumptionLoader";
import type { TariffRecord } from "./tariffService";

export interface ConsumptionWithTariff
  extends ConsumptionRecord {
  MatchedTariffCode: string | null;
  TariffVersion: string | null;
  AppliedEnergyRate: number | null;
  EnergyRevenue: number | null;
  TariffMatchStatus:
    | "Matched"
    | "Missing Tariff"
    | "Invalid Date"
    | "Missing Rate";
}

// Map consumption tariff names to EPI tariff codes.
const TARIFF_CODE_MAP: Record<string, string> = {
  homepower: "HP01",
  homelight: "HL01",
  businessrate: "BR01",
  industrial: "IN01",
  municipal: "MU01",
  government: "GV01",
};

function normaliseTariffCode(value: string): string {
  const cleaned = value.trim().toLowerCase();

  return (
    TARIFF_CODE_MAP[cleaned] ??
    value.trim().toUpperCase()
  );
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

  const text = value.trim().slice(0, 10);

  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    return null;
  }

  const date = new Date(`${text}T00:00:00Z`);

  return !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === text
    ? text
    : null;
}

// Existing consumption service remains available.
export async function getConsumptionData(
  province?: string,
  town?: string,
  transformer?: string
): Promise<ConsumptionRecord[]> {
  let readings = await loadConsumption();

  readings = filterByProvince(
    readings,
    province
  );

  readings = filterByTown(
    readings,
    town
  );

  readings = filterByTransformer(
    readings,
    transformer
  );

  return readings;
}

// New service: consumption with applicable historical tariffs.
export async function getConsumptionWithTariffs(
  province?: string,
  town?: string,
  transformer?: string
): Promise<ConsumptionWithTariff[]> {
  const [readings, rawTariffs] = await Promise.all([
    getConsumptionData(
      province,
      town,
      transformer
    ),
    loadTariffs(),
  ]);

  const tariffs = rawTariffs as TariffRecord[];

  // Group tariffs by code.
  const tariffMap = new Map<
    string,
    TariffRecord[]
  >();

  for (const tariff of tariffs) {
    const code = String(
      tariff.TariffCode ?? ""
    ).trim().toUpperCase();

    if (!code) {
      continue;
    }

    if (!tariffMap.has(code)) {
      tariffMap.set(code, []);
    }

    tariffMap.get(code)!.push(tariff);
  }

  // Sort each tariff's historical versions.
  for (const versions of tariffMap.values()) {
    versions.sort((a, b) => {
      const dateA = toDate(a.EffectiveDate) ?? "";
      const dateB = toDate(b.EffectiveDate) ?? "";

      return dateB.localeCompare(dateA);
    });
  }

  return readings.map((reading) => {
    const readingDate = toDate(
      reading.ReadingDateTime
    );

    const base = {
      ...reading,
      MatchedTariffCode: null,
      TariffVersion: null,
      AppliedEnergyRate: null,
      EnergyRevenue: null,
    };

    if (!readingDate) {
      return {
        ...base,
        TariffMatchStatus: "Invalid Date" as const,
      };
    }

    const tariffCode = normaliseTariffCode(
      reading.TariffCode
    );

    const versions =
      tariffMap.get(tariffCode) ?? [];

    // Select the latest tariff effective on the
    // reading date and not yet expired.
    const applicableTariff = versions.find(
      (tariff) => {
        const start = toDate(
          tariff.EffectiveDate
        );

        const end = toDate(
          tariff.EffectiveEndDate
        );

        if (!start) {
          return false;
        }

        if (start > readingDate) {
          return false;
        }

        if (end && readingDate > end) {
          return false;
        }

        return true;
      }
    );

    if (!applicableTariff) {
      return {
        ...base,
        TariffMatchStatus: "Missing Tariff" as const,
      };
    }

    const rate = toNumber(
      applicableTariff.EnergyChargePerKWh
    );

    if (rate === null || rate < 0) {
      return {
        ...base,
        MatchedTariffCode: tariffCode,
        TariffVersion:
          applicableTariff.TariffVersion ?? null,
        TariffMatchStatus: "Missing Rate" as const,
      };
    }

    return {
      ...base,
      MatchedTariffCode: tariffCode,
      TariffVersion:
        applicableTariff.TariffVersion ?? null,
      AppliedEnergyRate: rate,
      EnergyRevenue: reading.kWh * rate,
      TariffMatchStatus: "Matched" as const,
    };
  });
}
