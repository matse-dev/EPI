import * as XLSX from "xlsx";
import fs from "fs";

export async function loadSocioeconomic() {
  const filePath =
    "C:\\Users\\matse\\OneDrive\\Monamodi_AI_Projects\\DemoDS\\socioeconomic.xlsx";

  const buffer = fs.readFileSync(filePath);

  const workbook = XLSX.read(buffer, {
    type: "buffer",
  });

  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];

  return XLSX.utils.sheet_to_json(worksheet, {
    defval: null,
  });
}