import { loadWeather } from "./weatherLoader";

async function run() {
  const data: any[] = await loadWeather();

  console.log("Rows:", data.length);
  console.log("First Record:", data[0]);
}

run();