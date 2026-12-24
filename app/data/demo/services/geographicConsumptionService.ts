import "server-only";

import { loadConsumption } from "../loaders/consumptionLoader";
import { loadHierarchy } from "../loaders/hierarchyLoader";

export interface GeographicConsumptionRecord {
  province: string;
  town: string;
  substationID: string;
  feederID: string;
  consumptionMWh: number;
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

export async function getGeographicConsumption(): Promise<
  GeographicConsumptionRecord[]
> {
  const [consumption, hierarchy] = await Promise.all([
    loadConsumption(),
    loadHierarchy(),
  ]);

  // =====================================================
  // TRANSFORMER TO NETWORK HIERARCHY
  // =====================================================

  const transformerMap = new Map<
    string,
    NetworkLocation
  >();

  const ambiguousTransformers = new Set<string>();

  for (const row of hierarchy) {
    const transformerID = normalise(
      row.TransformerID
    );

    const feederID = normalise(row.FeederID);

    const substationID = normalise(
      row.SubstationID
    );

    const province = normalise(row.Province);
    const town = normalise(row.Town);

    if (
      !transformerID ||
      !feederID ||
      !substationID ||
      !province ||
      !town
    ) {
      continue;
    }

    const location: NetworkLocation = {
      province,
      town,
      substationID,
      feederID,
    };

    const existing = transformerMap.get(transformerID);

    if (existing) {
      const conflict =
        existing.province !== location.province ||
        existing.town !== location.town ||
        existing.substationID !== location.substationID ||
        existing.feederID !== location.feederID;

      if (conflict) {
        ambiguousTransformers.add(transformerID);
      }
    } else {
      transformerMap.set(transformerID, location);
    }
  }

  // Never assign an ambiguous transformer to a feeder.
  for (const transformerID of ambiguousTransformers) {
    transformerMap.delete(transformerID);
  }

  // =====================================================
  // AGGREGATE ACTUAL CONSUMPTION
  // =====================================================

  const grouped = new Map<
    string,
    GeographicConsumptionRecord
  >();

  let matchedReadings = 0;
  let missingTransformerMappings = 0;
  let ambiguousTransformerReadings = 0;
  let geographicMismatches = 0;

  let matchedConsumptionKWh = 0;
  let unmatchedConsumptionKWh = 0;

  for (const reading of consumption) {
    const transformerID = normalise(
      reading.TransformerID
    );

    const energy = Number(reading.kWh);

    if (!Number.isFinite(energy) || energy < 0) {
      continue;
    }

    if (ambiguousTransformers.has(transformerID)) {
      ambiguousTransformerReadings++;
      unmatchedConsumptionKWh += energy;
      continue;
    }

    const location = transformerMap.get(
      transformerID
    );

    if (!location) {
      missingTransformerMappings++;
      unmatchedConsumptionKWh += energy;
      continue;
    }

    // Validate the consumption geography.
    if (
      (normalise(reading.Province) &&
        normalise(reading.Province) !==
          location.province) ||
      (normalise(reading.Town) &&
        normalise(reading.Town) !==
          location.town)
    ) {
      geographicMismatches++;
      unmatchedConsumptionKWh += energy;
      continue;
    }

    matchedReadings++;
    matchedConsumptionKWh += energy;

    const key = JSON.stringify([
      location.province,
      location.town,
      location.substationID,
      location.feederID,
    ]);

    const existing = grouped.get(key);

    if (existing) {
      existing.consumptionMWh += energy / 1000;
    } else {
      grouped.set(key, {
        province: location.province,
        town: location.town,
        substationID: location.substationID,
        feederID: location.feederID,
        consumptionMWh: energy / 1000,
      });
    }
  }

  // =====================================================
  // DATA QUALITY DIAGNOSTICS
  // =====================================================

  console.info("[EPI GEOGRAPHIC CONSUMPTION DEBUG]", {
    consumptionRecords: consumption.length,
    hierarchyRecords: hierarchy.length,

    validTransformerMappings: transformerMap.size,
    ambiguousTransformers: ambiguousTransformers.size,

    matchedReadings,
    missingTransformerMappings,
    ambiguousTransformerReadings,
    geographicMismatches,

    matchedConsumptionMWh:
      matchedConsumptionKWh / 1000,

    unmatchedConsumptionMWh:
      unmatchedConsumptionKWh / 1000,

    groupedRecords: grouped.size,
  });

  return [...grouped.values()].sort(
    (a, b) => b.consumptionMWh - a.consumptionMWh
  );
}