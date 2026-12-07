import { loadInflation } from "./inflationLoader";

async function run() {
  const data: any[] = await loadInflation();

  console.log("Rows:", data.length);
  console.log("First Record:", data[0]);
}

run();