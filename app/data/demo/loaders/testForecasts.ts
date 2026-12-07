import { loadForecasts } from "./forecastsLoader";

async function run() {
  const data: any[] = await loadForecasts();

  console.log("Rows:", data.length);
  console.log("First Record:", data[0]);
}

run();