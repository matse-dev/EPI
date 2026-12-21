import * as XLSX from "xlsx";
import fs from "fs";

export async function loadTariffs() {
  const filePath =
    "C:\\Users\\matse\\OneDrive\\Monamodi_AI_Projects\\DemoDS\\tariffs_rsa.xlsx";

  const buffer = fs.readFileSync(filePath);

  const workbook = XLSX.read(buffer, {
    type: "buffer",
  });

  const worksheet = workbook.Sheets["Tariffs"];

  if (!worksheet) {
    throw new Error(
      "Tariffs worksheet not found in tariffs_rsa.xlsx"
    );
  }

  return XLSX.utils.sheet_to_json(worksheet, {
    defval: "",
  });
}