import { JSDOM } from "jsdom";
import { normalizeUrl } from "./crawl";

export function getHeadingFromHTML(html: string): string{
  const dom = new JSDOM(html);
  const heading1 = dom.window.document.querySelector("h1");
  const heading2 = dom.window.document.querySelector("h2");
  return heading1 ? heading1.textContent : heading2 ? heading2.textContent : "";
}

export function getFirstParagraphFromHTML(html: string): string{
    const dom = new JSDOM(html);
    const paragraph = dom.window.document.querySelector("p");
    return paragraph ? paragraph.textContent : "";
}

export function getURLsFromHTML(html: string, baseURL: string): string[]{
    const dom = new JSDOM(html);
    const links = dom.window.document.querySelectorAll("a");
    try {
        return Array.from(links).map(link => new URL(link.getAttribute("href") || "", baseURL).toString());
    } catch (error) {
        console.error(`Error parsing link URLs: ${error}`);
        return [];
    }
}

export function getImagesFromHTML(html: string, baseURL: string): string[]{
    const dom = new JSDOM(html);
    const images = dom.window.document.querySelectorAll("img");
    try {
        return Array.from(images).map(img => new URL(img.getAttribute("src") || "", baseURL).toString());
    } catch (error) {
        console.error(`Error parsing image URLs: ${error}`);
        return [];
    }
}

export type ExtractedPageData = {
    url: string;
    heading: string;
    first_paragraph: string;
    outgoing_links: string[];
    image_urls: string[];
}

export function extractPageData(html: string, pageURL: string): ExtractedPageData {
    return {
        url: pageURL,
        heading: getHeadingFromHTML(html),
        first_paragraph: getFirstParagraphFromHTML(html),
        outgoing_links: getURLsFromHTML(html, pageURL),
        image_urls: getImagesFromHTML(html, pageURL)
    };
}