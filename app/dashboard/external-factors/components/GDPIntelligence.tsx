import GDPIntelligenceClient from "./GDPIntelligenceClient";

import { getGDPIntelligence } from "@/app/data/demo/services/gdpService";

export default async function GDPIntelligence() {
  const { historicalData } = await getGDPIntelligence();

  return <GDPIntelligenceClient data={historicalData} />;
}