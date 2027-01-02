import "server-only";

import * as XLSX from "xlsx";
import fs from "fs";
import path from "path";

const FORECAST_FILE = path.join(
  "C:\\Users\\matse\\OneDrive\\Monamodi_AI_Projects\\DemoDS",
  "MLOutputs",
  "forecasts_epi_generated.xlsx"
);

export async function loadForecasts() {
  if (!fs.existsSync(FORECAST_FILE)) {
    throw new Error(
      `ML-generated forecast file not found: ${FORECAST_FILE}`
    );
  }

  const buffer = fs.readFileSync(FORECAST_FILE);

  const workbook = XLSX.read(buffer, {
    type: "buffer",
  });

  const worksheet = workbook.Sheets[
    workbook.SheetNames[0]
  ];

  return XLSX.utils.sheet_to_json(worksheet);
}