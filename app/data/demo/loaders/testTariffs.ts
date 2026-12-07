import { loadTariffs } from "./tariffsLoader";

async function run() {
  const data: any[] = await loadTariffs();

  console.log("Rows:", data.length);
  console.log("First Record:", data[0]);
}

run();