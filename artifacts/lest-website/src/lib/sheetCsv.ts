/** Parse Google Sheets CSV, including quoted commas, newlines and escaped quotes. */
export function parseSheetCSV(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let value = "";
  let quoted = false;

  for (let index = 0; index < text.length; index++) {
    const char = text[index];
    if (char === '"') {
      if (quoted && text[index + 1] === '"') {
        value += '"';
        index++;
      } else {
        quoted = !quoted;
      }
    } else if (!quoted && char === ",") {
      row.push(value);
      value = "";
    } else if (!quoted && (char === "\n" || char === "\r")) {
      row.push(value);
      if (row.some((cell) => cell.trim())) rows.push(row);
      row = [];
      value = "";
      if (char === "\r" && text[index + 1] === "\n") index++;
    } else {
      value += char;
    }
  }
  if (quoted) throw new Error("The spreadsheet contains an unfinished quoted cell.");
  row.push(value);
  if (row.some((cell) => cell.trim())) rows.push(row);

  const [header, ...records] = rows;
  if (!header) return [];
  const keys = header.map((cell) => cell.replace(/^\uFEFF/, "").trim().replace(/\s+/g, " ").toLowerCase());
  return records.map((cells) => Object.fromEntries(keys.map((key, index) => [key, (cells[index] ?? "").trim()])));
}
