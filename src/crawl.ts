import { ExtractedPageData, extractPageData } from "./extract.js";
import pLimit, { LimitFunction } from 'p-limit';

export function normalizeUrl(url: string): string {
  try {
    const normalizedUrl = new URL(url);
    const pathname = normalizedUrl.pathname.endsWith('/')
      ? normalizedUrl.pathname.slice(0, -1)
      : normalizedUrl.pathname;
    const normalizedPath = pathname === '' ? '' : pathname;
    return `${normalizedUrl.hostname}${normalizedPath}`;
  } catch (error) {
    console.error(`Invalid URL: ${url}`);
    throw new Error(`Invalid URL: ${url}`);
  }
}

export async function crawlSiteAsync(baseURL: string, maxConcurrent: number = 10, maxPages: number = 100): Promise<Record<string, ExtractedPageData>> {
  const crawler = new ConcurrentCrawler(baseURL, maxConcurrent, maxPages);
  return await crawler.crawl();
}

export class ConcurrentCrawler {
  baseURL: string;
  pages: Record<string, ExtractedPageData>;
  limit: LimitFunction;
  maxPages: number = 100;
  shouldStop: boolean = false;
  allTasks: Set<Promise<void>> = new Set();
  visitedURLs: Set<string> = new Set();

  constructor(baseURL: string, limit: number = 10, maxPages: number = 100) {
    this.baseURL = baseURL;
    this.pages = {};
    this.limit = pLimit(limit);
    this.maxPages = maxPages;
    this.shouldStop = false;
    this.allTasks = new Set();
    this.visitedURLs = new Set();
  }

  public async crawl(): Promise<Record<string, ExtractedPageData>> {
    const crawlTask = this.crawlPage();
    this.allTasks.add(crawlTask);
    crawlTask.finally(() => this.allTasks.delete(crawlTask));
    await crawlTask;
    return this.pages;
  }

  private addPageVisit(normalizedURL: string): boolean {
    if (this.shouldStop){
      return false;
    }
    if (this.visitedURLs.size >= this.maxPages) {
      this.shouldStop = true;
      console.warn(`Reached maximum page limit of ${this.maxPages}. Stopping crawl.`);
      return false;
    }

    if (this.visitedURLs.has(normalizedURL)) {
      return false;
    }
    this.visitedURLs.add(normalizedURL);
    return true;
  }

  private async getHTML(url: string): Promise<string> {
    return await this.limit(async () => {
      const response = await fetch(url, { headers: { 'User-Agent': 'BootCrawler/1.0)' } });
      if (!response.ok) {
        throw new Error(`Failed to fetch ${url}: ${response.statusText}`);
      }
      if (!response.headers.get('content-type')?.includes('text/html')) {
        throw new Error(`Invalid content type for ${url}: ${response.headers.get('content-type')}`);
      }
      return await response.text();
    }
    );
  }

  private async crawlPage(currentURL: string = this.baseURL): Promise<void> {
    if (this.shouldStop || !this.addPageVisit(normalizeUrl(currentURL))) {
      return;
    }

    try {
      console.log(`Crawling: ${currentURL}`);
      const html = await this.getHTML(currentURL);
      const data = extractPageData(html, currentURL);
      this.pages[normalizeUrl(currentURL)] = data;
      await Promise.all(data.outgoing_links.map(link => {
        if (normalizeUrl(link).startsWith(normalizeUrl(this.baseURL))) {
          const crawlTask = this.crawlPage(link);
          this.allTasks.add(crawlTask);
          crawlTask.finally(() => this.allTasks.delete(crawlTask));
          return crawlTask;
        }
        return Promise.resolve();
      }));
    } catch (error) {
      console.error(`Error crawling ${currentURL}: ${error}`);
    }
  }
}