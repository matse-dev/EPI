import * as XLSX from "xlsx";
import fs from "fs";

let cachedHierarchy: any[] | null = null;

export async function loadHierarchy() {
  if (cachedHierarchy) {
    return cachedHierarchy;
  }

  const filePath =
    "C:\\Users\\matse\\OneDrive\\Monamodi_AI_Projects\\DemoDS\\hierarchy.xlsx";

  const buffer =
    fs.readFileSync(filePath);

  const workbook = XLSX.read(buffer, {
    type: "buffer",
  });

  const sheetName =
    workbook.SheetNames[0];

  const worksheet =
    workbook.Sheets[sheetName];

  cachedHierarchy =
    XLSX.utils.sheet_to_json(
      worksheet
    );

  return cachedHierarchy;
}