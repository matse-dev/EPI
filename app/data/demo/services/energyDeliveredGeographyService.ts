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

export async function getEnergyDeliveredGeography() {
  const [delivery, meters, hierarchyData] = await Promise.all([
    loadEnergyDelivered(),
    loadMeters(),
    loadHierarchy(),
  ]);

  const hierarchy = hierarchyData as HierarchyRecord[];

  const meterMap = new Map(
    meters.map((meter) => [meter.MeterID, meter])
  );

  // One geographic record per feeder
  const feederMap = new Map<string, HierarchyRecord>();

  for (const record of hierarchy) {
    if (record.FeederID) {
      feederMap.set(record.FeederID, record);
    }
  }

  const records = delivery.map((reading) => {
    const meter = meterMap.get(reading.MeterID);

    const location = meter
      ? feederMap.get(meter.FeederID)
      : undefined;

    return {
      ...reading,

      FeederID: meter?.FeederID ?? "",
      TransformerID: meter?.TransformerID ?? "",

      Province: location?.Province ?? "",
      OU: location?.OU ?? "",
      Cluster: location?.Cluster ?? "",
      CNC: location?.CNC ?? "",
      Town: location?.Town ?? "",
      SubstationID: location?.SubstationID ?? "",

      HierarchyMatched: Boolean(location),
    };
  });

  const unmatchedRecords = records.filter(
    (record) => !record.HierarchyMatched
  ).length;

  return {
    records,
    totalRecords: records.length,
    matchedRecords: records.length - unmatchedRecords,
    unmatchedRecords,
  };
}