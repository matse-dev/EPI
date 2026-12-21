import "server-only";

import { loadConsumption } from "./consumptionLoader";
import { loadHierarchy } from "./hierarchyLoader";
import { getEnergyDeliveredGeography } from "../services/energyDeliveredGeographyService";

interface HierarchyRecord {
  Province: string;
  Town: string;
  Cluster: string;
  OU: string;
  CNC: string;
  SubstationID: string;
  FeederID: string;
  TransformerID: string;
}

interface ConsumptionRecord {
  ReadingDateTime: string | number | Date;
  CustomerID: string;
  MeterID: string;
  TransformerID: string;
  Province: string;
  Town: string;
  kWh: number | string;
}

interface FeederBalance {
  feederID: string;
  province: string;
  cluster: string;
  ou: string;
  cnc: string;
  substationID: string;
  deliveredKwh: number;
  consumedKwh: number;
  varianceKwh: number;
  lossPercent: number;
  customerCount: number;
  transformerCount: number;
  matchedIntervals: number;
}

export interface MonthlyEnergyBalance {
  month: string;
  deliveredKwh: number;
  consumedKwh: number;
  varianceKwh: number;
  lossPercent: number;
  matchedIntervals: number;
}

interface BalanceTotals {
  delivered: number;
  consumed: number;
  intervals: number;
}

function toNumber(value: unknown): number {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : NaN;
  }

  if (value === null || value === undefined) {
    return NaN;
  }

  const text = String(value)
    .trim()
    .replace(/\s/g, "")
    .replace(",", ".");

  return text ? Number(text) : NaN;
}

function normaliseDateTime(
  value: unknown
): string | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime())
      ? null
      : value.toISOString().slice(0, 19);
  }

  if (typeof value === "number") {
    const milliseconds = Math.round(
      (value - 25569) * 86400000
    );

    const date = new Date(milliseconds);

    return Number.isNaN(date.getTime())
      ? null
      : date.toISOString().slice(0, 19);
  }

  if (typeof value !== "string") {
    return null;
  }

  const text = value.trim().replace(" ", "T");

  const match = text.match(
    /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})$/
  );

  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const second = Number(match[6]);

  const date = new Date(
    Date.UTC(
      year,
      month - 1,
      day,
      hour,
      minute,
      second
    )
  );

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day ||
    date.getUTCHours() !== hour ||
    date.getUTCMinutes() !== minute ||
    date.getUTCSeconds() !== second
  ) {
    return null;
  }

  return date.toISOString().slice(0, 19);
}

function calculateLossPercent(
  delivered: number,
  consumed: number
): number {
  return delivered > 0
    ? ((delivered - consumed) / delivered) * 100
    : 0;
}

function createTotals(): BalanceTotals {
  return {
    delivered: 0,
    consumed: 0,
    intervals: 0,
  };
}

export async function getEnergyBalance(
  province?: string,
  town?: string,
  transformer?: string
) {
  const [
    consumptionData,
    hierarchyData,
    geography,
  ] = await Promise.all([
    loadConsumption(),
    loadHierarchy(),
    getEnergyDeliveredGeography(),
  ]);

  const hierarchy =
    hierarchyData as HierarchyRecord[];

  const consumption =
    consumptionData as ConsumptionRecord[];

  // TRANSFORMER TO FEEDER MAPPING

  const transformerMap = new Map<
    string,
    HierarchyRecord
  >();

  const ambiguousTransformers =
    new Set<string>();

  for (const row of hierarchy) {
    if (!row.TransformerID || !row.FeederID) {
      continue;
    }

    const existing = transformerMap.get(
      row.TransformerID
    );

    if (
      existing &&
      existing.FeederID !== row.FeederID
    ) {
      ambiguousTransformers.add(
        row.TransformerID
      );
    } else {
      transformerMap.set(
        row.TransformerID,
        row
      );
    }
  }

  for (const id of ambiguousTransformers) {
    transformerMap.delete(id);
  }

  // INTERVAL STORAGE

  const deliveryIntervals = new Map<
    string,
    number
  >();

  const consumptionIntervals = new Map<
    string,
    number
  >();

  const feederDetails = new Map<
    string,
    HierarchyRecord
  >();

  const feederCustomers = new Map<
    string,
    Set<string>
  >();

  const feederTransformers = new Map<
    string,
    Set<string>
  >();

  // DELIVERY READINGS

  for (const row of geography.records) {
    if (!row.HierarchyMatched) continue;
    if (province && row.Province !== province) continue;
    if (town && row.Town !== town) continue;

    if (
      transformer &&
      row.TransformerID !== transformer
    ) {
      continue;
    }

    const timestamp = normaliseDateTime(
      row.ReadingDateTime
    );

    const energy = toNumber(
      row.EnergyDeliveredKWh
    );

    if (
      !timestamp ||
      !Number.isFinite(energy) ||
      energy < 0 ||
      !row.FeederID
    ) {
      continue;
    }

    const key = `${row.FeederID}|${timestamp}`;

    deliveryIntervals.set(
      key,
      (deliveryIntervals.get(key) ?? 0) + energy
    );
  }

  // CONSUMPTION READINGS

  for (const row of consumption) {
    const transformerID = String(
      row.TransformerID ?? ""
    ).trim();

    const location =
      transformerMap.get(transformerID);

    if (!location) continue;

    if (
      province &&
      location.Province !== province
    ) {
      continue;
    }

    if (town && location.Town !== town) {
      continue;
    }

    if (
      transformer &&
      transformerID !== transformer
    ) {
      continue;
    }

    const timestamp = normaliseDateTime(
      row.ReadingDateTime
    );

    const energy = toNumber(row.kWh);

    if (
      !timestamp ||
      !Number.isFinite(energy) ||
      energy < 0
    ) {
      continue;
    }

    const feederID = location.FeederID;
    const key = `${feederID}|${timestamp}`;

    feederDetails.set(feederID, location);

    consumptionIntervals.set(
      key,
      (consumptionIntervals.get(key) ?? 0) + energy
    );

    if (!feederCustomers.has(feederID)) {
      feederCustomers.set(
        feederID,
        new Set<string>()
      );
    }

    if (!feederTransformers.has(feederID)) {
      feederTransformers.set(
        feederID,
        new Set<string>()
      );
    }

    if (row.CustomerID) {
      feederCustomers
        .get(feederID)!
        .add(String(row.CustomerID));
    }

    feederTransformers
      .get(feederID)!
      .add(transformerID);
  }

  // COVERAGE METRICS

  const totalDeliveryIntervals =
    deliveryIntervals.size;

  const totalConsumptionIntervals =
    consumptionIntervals.size;

  const totalDeliveryKwh = Array.from(
    deliveryIntervals.values()
  ).reduce((sum, value) => sum + value, 0);

  const totalConsumptionKwh = Array.from(
    consumptionIntervals.values()
  ).reduce((sum, value) => sum + value, 0);

  let unmatchedDeliveryIntervals = 0;
  let unmatchedDeliveryKwh = 0;

  for (const [key, energy] of deliveryIntervals) {
    if (!consumptionIntervals.has(key)) {
      unmatchedDeliveryIntervals++;
      unmatchedDeliveryKwh += energy;
    }
  }

  let unmatchedConsumptionIntervals = 0;
  let unmatchedConsumptionKwh = 0;

  for (const [key, energy] of consumptionIntervals) {
    if (!deliveryIntervals.has(key)) {
      unmatchedConsumptionIntervals++;
      unmatchedConsumptionKwh += energy;
    }
  }

  // MATCH FEEDER INTERVALS

  const feederTotals = new Map<
    string,
    BalanceTotals
  >();

  const monthlyTotals = new Map<
    string,
    BalanceTotals
  >();

  for (const [key, delivered] of deliveryIntervals) {
    const consumed =
      consumptionIntervals.get(key);

    if (consumed === undefined) {
      continue;
    }

    const separator = key.indexOf("|");

    if (separator < 0) {
      continue;
    }

    const feederID = key.slice(0, separator);
    const timestamp = key.slice(separator + 1);
    const month = timestamp.slice(0, 7);

    if (!feederTotals.has(feederID)) {
      feederTotals.set(
        feederID,
        createTotals()
      );
    }

    const feeder = feederTotals.get(
      feederID
    )!;

    feeder.delivered += delivered;
    feeder.consumed += consumed;
    feeder.intervals++;

    if (!monthlyTotals.has(month)) {
      monthlyTotals.set(
        month,
        createTotals()
      );
    }

    const monthly = monthlyTotals.get(
      month
    )!;

    monthly.delivered += delivered;
    monthly.consumed += consumed;
    monthly.intervals++;
  }

  // FEEDER BALANCES

  const feederBalances: FeederBalance[] = [];

  for (const [feederID, totals] of feederTotals) {
    const location =
      feederDetails.get(feederID);

    if (!location) {
      continue;
    }

    const varianceKwh =
      totals.delivered - totals.consumed;

    feederBalances.push({
      feederID,
      province: location.Province,
      cluster: location.Cluster,
      ou: location.OU,
      cnc: location.CNC,
      substationID: location.SubstationID,

      deliveredKwh: totals.delivered,
      consumedKwh: totals.consumed,
      varianceKwh,

      lossPercent: calculateLossPercent(
        totals.delivered,
        totals.consumed
      ),

      customerCount:
        feederCustomers.get(feederID)?.size ?? 0,

      transformerCount:
        feederTransformers.get(feederID)?.size ?? 0,

      matchedIntervals: totals.intervals,
    });
  }

  feederBalances.sort((a, b) =>
    a.feederID.localeCompare(b.feederID)
  );

  // MONTHLY BALANCES

  const monthlyBalances: MonthlyEnergyBalance[] =
    Array.from(monthlyTotals.entries())
      .map(([month, totals]) => {
        const varianceKwh =
          totals.delivered - totals.consumed;

        return {
          month,
          deliveredKwh: totals.delivered,
          consumedKwh: totals.consumed,
          varianceKwh,

          lossPercent: calculateLossPercent(
            totals.delivered,
            totals.consumed
          ),

          matchedIntervals: totals.intervals,
        };
      })
      .sort((a, b) =>
        a.month.localeCompare(b.month)
      );

  // OVERALL MATCHED TOTALS

  const deliveredKwh = feederBalances.reduce(
    (sum, row) => sum + row.deliveredKwh,
    0
  );

  const consumedKwh = feederBalances.reduce(
    (sum, row) => sum + row.consumedKwh,
    0
  );

  const varianceKwh =
    deliveredKwh - consumedKwh;

  const lossPercent = calculateLossPercent(
    deliveredKwh,
    consumedKwh
  );

  const matchedFeederIDs = new Set(
    feederBalances.map((row) => row.feederID)
  );

  const customerCount = new Set(
    [...matchedFeederIDs].flatMap(
      (feederID) => [
        ...(feederCustomers.get(feederID) ?? []),
      ]
    )
  ).size;

  const feederCount =
    feederBalances.length;

  const transformerCount = new Set(
    [...matchedFeederIDs].flatMap(
      (feederID) => [
        ...(feederTransformers.get(feederID) ?? []),
      ]
    )
  ).size;

  const matchedIntervals =
    feederBalances.reduce(
      (sum, row) => sum + row.matchedIntervals,
      0
    );

  const intervalCoveragePercent =
    totalDeliveryIntervals > 0
      ? (matchedIntervals / totalDeliveryIntervals) * 100
      : 0;

  const energyCoveragePercent =
    totalDeliveryKwh > 0
      ? (deliveredKwh / totalDeliveryKwh) * 100
      : 0;

  return {
    // Existing results
    deliveredKwh,
    consumedKwh,
    varianceKwh,
    lossPercent,
    customerCount,
    feederCount,
    transformerCount,
    matchedIntervals,
    feederBalances,
    monthlyBalances,
    balanceStatus: "Indicative",

    // New coverage metrics
    coverage: {
      totalDeliveryIntervals,
      totalConsumptionIntervals,
      matchedIntervals,
      unmatchedDeliveryIntervals,
      unmatchedConsumptionIntervals,

      totalDeliveryKwh,
      totalConsumptionKwh,

      matchedDeliveryKwh: deliveredKwh,
      matchedConsumptionKwh: consumedKwh,

      unmatchedDeliveryKwh,
      unmatchedConsumptionKwh,

      intervalCoveragePercent,
      energyCoveragePercent,
    },
  };
}