import "server-only";

import { getGeographicConsumption } from "./geographicConsumptionService";
import { loadEnergyDelivered } from "../loaders/energyDeliveredLoader";
import { loadMeters } from "../loaders/meterLoader";
import { loadHierarchy } from "../loaders/hierarchyLoader";

export interface GeographicEnergyVarianceRecord {
  province: string;
  town: string;
  substationID: string;
  feederID: string;
  deliveredMWh: number;
  consumedMWh: number;
  varianceMWh: number;
  variancePercent: number | null;
}

interface NetworkLocation {
  province: string;
  town: string;
  substationID: string;
  feederID: string;
}

function normalise(value: unknown): string {
  return String(value ?? "").trim();
}

export async function getGeographicEnergyVariance(): Promise<
  GeographicEnergyVarianceRecord[]
> {
  const [consumption, delivered, meters, hierarchy] =
    await Promise.all([
      getGeographicConsumption(),
      loadEnergyDelivered(),
      loadMeters(),
      loadHierarchy(),
    ]);

  // =====================================================
  // FEEDER TO NETWORK HIERARCHY
  // =====================================================

  const feederMap = new Map<string, NetworkLocation>();

  const ambiguousFeeders = new Set<string>();

  for (const row of hierarchy) {
    const feederID = normalise(row.FeederID);

    const location: NetworkLocation = {
      province: normalise(row.Province),
      town: normalise(row.Town),
      substationID: normalise(row.SubstationID),
      feederID,
    };

    if (
      !feederID ||
      !location.province ||
      !location.town ||
      !location.substationID
    ) {
      continue;
    }

    const existing = feederMap.get(feederID);

    if (existing) {
      if (
        existing.province !== location.province ||
        existing.town !== location.town ||
        existing.substationID !== location.substationID
      ) {
        ambiguousFeeders.add(feederID);
      }
    } else {
      feederMap.set(feederID, location);
    }
  }

  for (const id of ambiguousFeeders) {
    feederMap.delete(id);
  }

  // =====================================================
  // DELIVERY METER TO FEEDER
  // =====================================================

  const meterToFeeder = new Map<string, string>();

  for (const meter of meters) {
    const meterID = normalise(meter.MeterID);
    const feederID = normalise(meter.FeederID);

    if (meterID && feederID) {
      meterToFeeder.set(meterID, feederID);
    }
  }

  // =====================================================
  // AGGREGATE DELIVERED ENERGY
  // =====================================================

  const deliveredByFeeder = new Map<string, number>();

  let matchedDeliveryReadings = 0;
  let unmatchedDeliveryReadings = 0;

  for (const reading of delivered) {
    const meterID = normalise(reading.MeterID);
    const feederID = meterToFeeder.get(meterID);

    if (!feederID || !feederMap.has(feederID)) {
      unmatchedDeliveryReadings++;
      continue;
    }

    const energy = Number(reading.EnergyDeliveredKWh);

    if (!Number.isFinite(energy) || energy < 0) {
      continue;
    }

    deliveredByFeeder.set(
      feederID,
      (deliveredByFeeder.get(feederID) ?? 0) +
        energy / 1000
    );

    matchedDeliveryReadings++;
  }

  // =====================================================
  // CONSUMPTION BY FEEDER
  // =====================================================

  const consumptionByFeeder = new Map<string, number>();

  for (const record of consumption) {
    consumptionByFeeder.set(
      record.feederID,
      (consumptionByFeeder.get(record.feederID) ?? 0) +
        record.consumptionMWh
    );
  }

  // =====================================================
  // COMBINE DELIVERY AND CONSUMPTION
  // =====================================================

  const results: GeographicEnergyVarianceRecord[] = [];

  const allFeeders = new Set([
    ...deliveredByFeeder.keys(),
    ...consumptionByFeeder.keys(),
  ]);

  for (const feederID of allFeeders) {
    const location = feederMap.get(feederID);

    if (!location) continue;

    const deliveredMWh =
      deliveredByFeeder.get(feederID) ?? 0;

    const consumedMWh =
      consumptionByFeeder.get(feederID) ?? 0;

    const varianceMWh =
      deliveredMWh - consumedMWh;

    const variancePercent =
      deliveredMWh > 0
        ? (varianceMWh / deliveredMWh) * 100
        : null;

    results.push({
      province: location.province,
      town: location.town,
      substationID: location.substationID,
      feederID,
      deliveredMWh,
      consumedMWh,
      varianceMWh,
      variancePercent,
    });
  }

  console.info("[EPI GEOGRAPHIC ENERGY VARIANCE DEBUG]", {
    consumptionRecords: consumption.length,
    deliveryReadings: delivered.length,
    matchedDeliveryReadings,
    unmatchedDeliveryReadings,
    feedersCompared: results.length,
    ambiguousFeeders: ambiguousFeeders.size,
  });

  return results.sort(
    (a, b) => b.deliveredMWh - a.deliveredMWh
  );
}