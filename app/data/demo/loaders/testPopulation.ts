import { loadPopulation } from "./populationLoader";

async function run() {
  const data: any[] = await loadPopulation();

  console.log("Rows:", data.length);
  console.log("First Record:", data[0]);
}

run();