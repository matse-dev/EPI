import { getEnergyDeliveredGeography } from "@/app/data/demo/services/energyDeliveredGeographyService";

import ExecutiveEnergyDeliveredClient from "./ExecutiveEnergyDeliveredClient";

export default async function ExecutiveEnergyDeliveredByProvince() {
  const geography = await getEnergyDeliveredGeography();

  const data = geography.records
    .filter(
      (row) =>
        row.HierarchyMatched &&
        Number.isFinite(row.EnergyDeliveredKWh) &&
        row.EnergyDeliveredKWh >= 0
    )
    .map((row) => ({
      Province: row.Province,
      Town: row.Town,
      SubstationID: row.SubstationID,
      FeederID: row.FeederID,
      TransformerID: row.TransformerID,
      ReadingDateTime: row.ReadingDateTime,
      EnergyDeliveredKWh: row.EnergyDeliveredKWh,
    }));

  return (
    <ExecutiveEnergyDeliveredClient data={data} />
  );
}