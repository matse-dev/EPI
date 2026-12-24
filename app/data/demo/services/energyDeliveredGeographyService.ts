import "server-only";

import { loadEnergyDelivered } from "../loaders/energyDeliveredLoader";
import { loadMeters } from "../loaders/meterLoader";
import { loadHierarchy } from "../loaders/hierarchyLoader";

interface HierarchyRecord {
  OU: string;
  Cluster: string;
  CNC: string;
  Province: string;
  Town: string;
  SubstationID: string;
  FeederID: string;
  TransformerID: string;
}

interface FeederLocation {
  OU: string;
  Cluster: string;
  CNC: string;
  Province: string;
  Town: string;
  SubstationID: string;
  FeederID: string;
}

function normalise(value: unknown): string {
  return String(value ?? "").trim();
}

function getFeederLocation(
  record: HierarchyRecord
): FeederLocation {
  return {
    OU: normalise(record.OU),
    Cluster: normalise(record.Cluster),
    CNC: normalise(record.CNC),
    Province: normalise(record.Province),
    Town: normalise(record.Town),
    SubstationID: normalise(record.SubstationID),
    FeederID: normalise(record.FeederID),
  };
}

function sameLocation(
  first: FeederLocation,
  second: FeederLocation
): boolean {
  return (
    first.OU === second.OU &&
    first.Cluster === second.Cluster &&
    first.CNC === second.CNC &&
    first.Province === second.Province &&
    first.Town === second.Town &&
    first.SubstationID === second.SubstationID
  );
}

export async function getEnergyDeliveredGeography() {
  const [delivery, meters, hierarchyData] =
    await Promise.all([
      loadEnergyDelivered(),
      loadMeters(),
      loadHierarchy(),
    ]);

  const hierarchy =
    hierarchyData as HierarchyRecord[];

  // Only feeder delivery meters belong here.
  const deliveryMeters = meters.filter(
    (meter) =>
      meter.MeterType
        .toLowerCase()
        .includes("delivery") &&
      normalise(meter.FeederID) !== ""
  );

  const meterMap = new Map(
    deliveryMeters.map((meter) => [
      normalise(meter.MeterID),
      meter,
    ])
  );

  // One geographic location per feeder.
  const feederMap = new Map<
    string,
    FeederLocation
  >();

  // Track feeders with conflicting hierarchy assignments.
  const conflictingFeeders = new Set<string>();

  for (const record of hierarchy) {
    const feederID = normalise(record.FeederID);

    if (!feederID) continue;

    const location = getFeederLocation(record);

    const existing = feederMap.get(feederID);

    if (!existing) {
      feederMap.set(feederID, location);
      continue;
    }

    if (!sameLocation(existing, location)) {
      conflictingFeeders.add(feederID);
    }
  }

  // Never assign an ambiguous geographic location.
  for (const feederID of conflictingFeeders) {
    feederMap.delete(feederID);
  }

  if (conflictingFeeders.size > 0) {
    console.warn(
      "[EPI] Feeders with conflicting hierarchy assignments:",
      Array.from(conflictingFeeders)
    );
  }

  let unmatchedMeters = 0;

  const records = delivery.map((reading) => {
    const meter = meterMap.get(
      normalise(reading.MeterID)
    );

    const feederID = meter
      ? normalise(meter.FeederID)
      : "";

    const location = feederID
      ? feederMap.get(feederID)
      : undefined;

    if (!meter) {
      unmatchedMeters++;
    }

    return {
      ...reading,

      // Delivery meter is linked to the feeder.
      FeederID: feederID,

      // Feeder delivery is not assigned
      // to an individual transformer.
      TransformerID: "",

      Province: location?.Province ?? "",
      OU: location?.OU ?? "",
      Cluster: location?.Cluster ?? "",
      CNC: location?.CNC ?? "",
      Town: location?.Town ?? "",
      SubstationID:
        location?.SubstationID ?? "",

      HierarchyMatched: Boolean(location),
    };
  });

  const matchedRecords = records.filter(
    (record) => record.HierarchyMatched
  ).length;

  const unmatchedRecords =
    records.length - matchedRecords;

  // Total energy from all valid delivery readings.
  const totalDeliveredKWh = records.reduce(
    (sum, record) =>
      sum + record.EnergyDeliveredKWh,
    0
  );

  // Energy that can be assigned geographically.
  const geographicallyMatchedKWh = records
    .filter((record) => record.HierarchyMatched)
    .reduce(
      (sum, record) =>
        sum + record.EnergyDeliveredKWh,
      0
    );

  console.info("[EPI Energy Delivered Geography]", {
    deliveryRecords: records.length,
    matchedRecords,
    unmatchedRecords,
    unmatchedMeters,
    conflictingFeeders: conflictingFeeders.size,
  });

  return {
    records,

    totalRecords: records.length,
    matchedRecords,
    unmatchedRecords,

    unmatchedMeters,
    conflictingFeeders: Array.from(
      conflictingFeeders
    ),

    totalDeliveredMWh:
      totalDeliveredKWh / 1000,

    geographicallyMatchedMWh:
      geographicallyMatchedKWh / 1000,
  };
}