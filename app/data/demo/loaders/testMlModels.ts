import { loadMlModels } from "./mlModelsLoader";

async function run() {
  const data: any[] = await loadMlModels();

  console.log("Rows:", data.length);
  console.log("First Record:", data[0]);
}

run();