import "server-only";

import { randomUUID } from "node:crypto";
import { spawn } from "node:child_process";
import { mkdir, open, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { parseGmapsResultsCsv, type GmapsScrapeRow } from "@/lib/gmaps-csv-parse";

const DOCKER_IMAGE = "gosom/google-maps-scraper";
const SCRAPE_TIMEOUT_MS = 5 * 60 * 1000;

export type GmapsJobMeta = {
  jobId: string;
  query: string;
  location: string;
  searchLine: string;
  createdAt: string;
  resultCount: number;
  csvPath: string;
};

function jobsRoot() {
  return join(process.cwd(), "gmaps-output", "jobs");
}

export function scraperRuntimeAvailable(): boolean {
  return typeof process.cwd === "function";
}

function sanitizeSearchPart(value: string, max = 120): string {
  return value.replace(/[\r\n"\\|;&`$]/g, " ").trim().slice(0, max);
}

async function runDockerScrape(
  jobDir: string,
  depth: string,
): Promise<{ code: number | null; signal: NodeJS.Signals | null; stderr?: string }> {
  const outputPath = join(jobDir, "results.csv");
  const touch = await open(outputPath, "w");
  await touch.close();

  const args = [
    "run",
    "--rm",
    "-v",
    `${jobDir}:/out`,
    "-v",
    "gmaps-playwright-cache:/opt",
    DOCKER_IMAGE,
    "-input",
    "/out/queries.txt",
    "-results",
    "/out/results.csv",
    "-depth",
    depth,
    "-lang",
    "en",
    "-c",
    "1",
    "-exit-on-inactivity",
    "3m",
  ];

  return new Promise((resolve, reject) => {
    const child = spawn("docker", args, { cwd: process.cwd(), stdio: ["ignore", "pipe", "pipe"] });
    let stderr = "";
    child.stderr?.on("data", (chunk: Buffer) => {
      stderr = (stderr + chunk.toString()).slice(-4000);
    });
    const timer = setTimeout(() => {
      child.kill("SIGTERM");
    }, SCRAPE_TIMEOUT_MS);
    child.on("error", (err) => {
      clearTimeout(timer);
      reject(err);
    });
    child.on("close", (code, signal) => {
      clearTimeout(timer);
      if (code !== 0 && stderr.trim()) {
        resolve({ code, signal, stderr: stderr.trim() });
        return;
      }
      resolve({ code, signal });
    });
  });
}

export async function runGmapsScrape(input: {
  query: string;
  location: string;
  depth?: number;
}): Promise<{ meta: GmapsJobMeta; results: GmapsScrapeRow[] }> {
  const query = sanitizeSearchPart(input.query);
  const location = sanitizeSearchPart(input.location);
  if (!query || !location) throw new Error("Query and location are required.");

  const searchLine = `${query} in ${location}`;
  const jobId = randomUUID();
  const jobDir = join(jobsRoot(), jobId);
  await mkdir(jobDir, { recursive: true, mode: 0o700 });
  await writeFile(join(jobDir, "queries.txt"), `${searchLine}\n`, { mode: 0o600 });

  const depth = String(Math.min(5, Math.max(1, input.depth ?? 1)));

  let scrapeNote = "";
  try {
    const exit = await runDockerScrape(jobDir, depth);
    if (exit.stderr) scrapeNote = exit.stderr;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Docker scrape failed";
    if (/ENOENT|spawn docker/i.test(message)) {
      throw new Error(
        "Docker is not available in this environment. Run the admin app locally (`npm run dev`) with Docker Desktop running, or use the google-maps-scraper skill from your machine.",
      );
    }
    throw new Error(message);
  }

  let csvText = "";
  try {
    csvText = await readFile(join(jobDir, "results.csv"), "utf8");
  } catch {
    csvText = "";
  }

  const results = parseGmapsResultsCsv(csvText);
  if (!results.length && scrapeNote) throw new Error(scrapeNote);
  const csvPath = join(jobDir, "results.csv");
  const meta: GmapsJobMeta = {
    jobId,
    query,
    location,
    searchLine,
    createdAt: new Date().toISOString(),
    resultCount: results.length,
    csvPath,
  };

  await writeFile(join(jobDir, "meta.json"), JSON.stringify(meta, null, 2), { mode: 0o600 });
  await writeFile(join(jobsRoot(), "latest.json"), JSON.stringify({ jobId }, null, 2), { mode: 0o600 });

  return { meta, results };
}

export async function readJobCsv(jobId: string): Promise<{ meta: GmapsJobMeta; csv: Buffer }> {
  if (!/^[0-9a-f-]{36}$/i.test(jobId)) throw new Error("Invalid job id.");
  const jobDir = join(jobsRoot(), jobId);
  const metaRaw = await readFile(join(jobDir, "meta.json"), "utf8");
  const meta = JSON.parse(metaRaw) as GmapsJobMeta;
  const csv = await readFile(join(jobDir, "results.csv"));
  return { meta, csv };
}