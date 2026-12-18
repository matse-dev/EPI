import { getEnergyDeliveredGeography } from "@/app/data/demo/services/energyDeliveredGeographyService";
import EnergyDeliveredClient from "./EnergyDeliveredClient";

export default async function EnergyDeliveredIntelligence() {
  const geography = await getEnergyDeliveredGeography();

  return (
    <EnergyDeliveredClient
      data={geography.records}
    />
  );
}