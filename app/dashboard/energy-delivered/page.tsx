import EnergyDeliveredIntelligence from "./components/EnergyDeliveredIntelligence";
import EnergyDeliveredQuality from "./components/EnergyDeliveredQuality";

export default function EnergyDeliveredPage() {
  return (
    <div className="space-y-6">
      <EnergyDeliveredIntelligence />
      <EnergyDeliveredQuality />
    </div>
  );
}