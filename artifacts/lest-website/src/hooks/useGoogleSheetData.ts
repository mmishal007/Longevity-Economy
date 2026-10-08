import { useState, useEffect } from "react";
import { parseSheetCSV } from "@/lib/sheetCsv";

const SHEET_BASE_URL =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vTUQRE7bW1tLjkwq7mXMZF0aazNr4doeDKv6u9amaDMHM9dvYyh0HiLJJvpUCjWYH0OOTV0GQm1b9WW/pub?output=csv";

export function useGoogleSheetData(gid?: string) {
  const [data, setData] = useState<Record<string, string>[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [available, setAvailable] = useState(true);

  useEffect(() => {
    const url = gid ? `${SHEET_BASE_URL}&gid=${gid}` : SHEET_BASE_URL;

    setLoading(true);
    fetch(url, { cache: "no-store" })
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
        setData(parseSheetCSV(text));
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

export const PEOPLE_GID = "0";
export const PROJECTS_GID = "1827174545";
