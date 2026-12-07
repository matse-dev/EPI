import { getHierarchySummary }
from "./hierarchyService";

async function run() {
  const result =
    await getHierarchySummary();

  console.log("Clusters:", result.clusters.length);
  console.log("CNC:", result.cncList.length);
  console.log("Provinces:", result.provinces.length);
  console.log("Towns:", result.towns.length);
  console.log("Substations:", result.substations.length);
  console.log("Feeders:", result.feeders.length);
  console.log("Transformers:", result.transformers.length);
}

run();