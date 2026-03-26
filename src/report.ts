import type { ExtractedPageData } from "./extract.js";
import { writeFileSync } from "node:fs";
import { resolve }  from "node:path";

export function writeJSONReport(data: Record<string, ExtractedPageData>, filename: string = "report.json"): void {
    const fullpath = resolve(process.cwd(), filename)
    const sortedData = Object.fromEntries(Object.entries(data).sort((a, b) => a[0].localeCompare(b[0])));
    const jsonData = JSON.stringify(sortedData, null, 2);
    writeFileSync(fullpath, jsonData);
}   