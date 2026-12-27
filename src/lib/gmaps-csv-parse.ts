/** Minimal RFC-style CSV line parser (quoted fields, doubled quotes). */
export function parseCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') {
          cur += '"';
          i++;
        } else inQuotes = false;
      } else cur += ch;
    } else if (ch === '"') inQuotes = true;
    else if (ch === ",") {
      out.push(cur);
      cur = "";
    } else cur += ch;
  }
  out.push(cur);
  return out;
}

export type GmapsScrapeRow = {
  name: string;
  address: string;
  rating: string;
  phone: string;
  website: string;
  category: string;
};

export function parseGmapsResultsCsv(content: string): GmapsScrapeRow[] {
  const lines = content.trim().split(/\r?\n/);
  if (lines.length < 2) return [];
  const headers = parseCsvLine(lines[0]);
  const col = (name: string) => headers.indexOf(name);
  const iTitle = col("title");
  const iAddress = col("address");
  const iRating = col("review_rating");
  const iPhone = col("phone");
  const iWeb = col("website");
  const iCat = col("category");

  const rows: GmapsScrapeRow[] = [];
  for (let l = 1; l < lines.length; l++) {
    const line = lines[l];
    if (!line.trim()) continue;
    const fields = parseCsvLine(line);
    const name = (iTitle >= 0 ? fields[iTitle] : "")?.trim() ?? "";
    if (!name) continue;
    rows.push({
      name,
      address: iAddress >= 0 ? fields[iAddress] ?? "" : "",
      rating: iRating >= 0 ? fields[iRating] ?? "" : "",
      phone: iPhone >= 0 ? fields[iPhone] ?? "" : "",
      website: iWeb >= 0 ? fields[iWeb] ?? "" : "",
      category: iCat >= 0 ? fields[iCat] ?? "" : "",
    });
  }
  return rows;
}