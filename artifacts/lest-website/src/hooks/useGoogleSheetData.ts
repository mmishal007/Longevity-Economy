import { useState, useEffect } from "react";

const SHEET_BASE_URL =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vTUQRE7bW1tLjkwq7mXMZF0aazNr4doeDKv6u9amaDMHM9dvYyh0HiLJJvpUCjWYH0OOTV0GQm1b9WW/pub?output=csv";

function parseCSV(text: string): Record<string, string>[] {
  const lines = text.split("\n").filter((l) => l.trim());
  if (lines.length < 2) return [];
  const headers = parseCSVLine(lines[0]).map((h) => h.trim().toLowerCase());
  return lines.slice(1).map((line) => {
    const values = parseCSVLine(line);
    const row: Record<string, string> = {};
    headers.forEach((h, i) => {
      row[h] = (values[i] || "").trim();
    });
    return row;
  });
}

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      result.push(current);
      current = "";
    } else {
      current += char;
    }
  }
  result.push(current);
  return result;
}

export function useGoogleSheetData(gid?: string) {
  const [data, setData] = useState<Record<string, string>[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [available, setAvailable] = useState(true);

  useEffect(() => {
    const url = gid ? `${SHEET_BASE_URL}&gid=${gid}` : SHEET_BASE_URL;

    setLoading(true);
    fetch(url)
      .then((res) => {
        if (!res.ok) {
          setAvailable(false);
          throw new Error("Sheet not available");
        }
        return res.text();
      })
      .then((text) => {
        if (text.includes("<!DOCTYPE html>") || text.includes("<html")) {
          setAvailable(false);
          setData([]);
          setError(null);
          return;
        }
        setData(parseCSV(text));
        setAvailable(true);
        setError(null);
      })
      .catch((err) => {
        if (err.message !== "Sheet not available") {
          setError(err.message);
        }
      })
      .finally(() => setLoading(false));
  }, [gid]);

  return { data, loading, error, available };
}

export const PEOPLE_GID = undefined;
export const PROJECTS_GID = "1827174545";
