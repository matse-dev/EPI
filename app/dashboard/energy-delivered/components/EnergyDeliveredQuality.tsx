import { getEnergyDeliveredQuality } from "@/app/data/demo/services/energyDeliveredQualityService";
import EnergyDeliveredQualityClient from "./EnergyDeliveredQualityClient";

export default async function EnergyDeliveredQuality() {
  const quality = await getEnergyDeliveredQuality();

  return (
    <EnergyDeliveredQualityClient
      quality={quality}
    />
  );
}