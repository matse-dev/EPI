import { loadHierarchy } from "./hierarchyLoader";

async function run() {
  const data: any[] = await loadHierarchy();

  console.log("Rows:", data.length);
  console.log("First Record:", data[0]);
}

run();