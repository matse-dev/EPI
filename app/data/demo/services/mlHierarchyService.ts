import {
  loadHistoricalConsumption,
  DailyHistoricalConsumption,
} from "../loaders/historicalConsumptionLoader";

import { loadHierarchy } from "../loaders/hierarchyLoader";

export interface MLConsumptionRecord
  extends DailyHistoricalConsumption {
  OU: string;
  Cluster: string;
  CNC: string;
  SubstationID: string;
  Substation: string;
  FeederID: string;
  Feeder: string;
  Transformer: string;
}

interface HierarchyRecord {
  OU: string;
  Cluster: string;
  CNC: string;
  Province: string;
  Town: string;
  SubstationID: string;
  Substation: string;
  FeederID: string;
  Feeder: string;
  TransformerID: string;
  Transformer: string;
}

export async function getMLConsumptionData(): Promise<
  MLConsumptionRecord[]
> {
  const [consumption, hierarchy] = await Promise.all([
    loadHistoricalConsumption(),
    loadHierarchy(),
  ]);

  const hierarchyMap = new Map<
    string,
    HierarchyRecord
  >();

  for (const row of hierarchy as HierarchyRecord[]) {
    if (row.TransformerID) {
      hierarchyMap.set(
        String(row.TransformerID).trim(),
        row
      );
    }
  }

  const results: MLConsumptionRecord[] = [];

  for (const record of consumption) {
    const transformerID = String(
      record.TransformerID ?? ""
    ).trim();

    const location = hierarchyMap.get(
      transformerID
    );

    if (!location) {
      continue;
    }

    results.push({
      ...record,

      OU: location.OU,
      Cluster: location.Cluster,
      CNC: location.CNC,

      Province: location.Province,
      Town: location.Town,

      SubstationID: location.SubstationID,
      Substation: location.Substation,

      FeederID: location.FeederID,
      Feeder: location.Feeder,

      Transformer: location.Transformer,
    });
  }

  return results;
}