import { describe, expect, it} from 'vitest';
import { 
    getFirstParagraphFromHTML, 
    getHeadingFromHTML, 
    getURLsFromHTML, 
    getImagesFromHTML, 
    extractPageData, 
    type ExtractedPageData } from '../extract.js';

describe('getHeadingFromHTML', () => {
  it('should return the text content of the first h1 element', () => {
    const html = '<h1>Heading 1</h1><h2>Heading 2</h2>';
    expect(getHeadingFromHTML(html)).toBe('Heading 1');
  });

  it('should return the text content of the first h2 element if no h1 element is present', () => {
    const html = '<h2>Heading 2</h2>';
    expect(getHeadingFromHTML(html)).toBe('Heading 2');
  });

  it('should return an empty string if no h1 or h2 elements are present', () => {
    const html = '<p>Paragraph</p>';
    expect(getHeadingFromHTML(html)).toBe('');
  });
});

describe('getFirstParagraphFromHTML', () => {
  it('should return the text content of the first p element', () => {
    const html = '<p>First paragraph</p><p>Second paragraph</p>';
    expect(getFirstParagraphFromHTML(html)).toBe('First paragraph');
  });

  it('should return an empty string if no p elements are present', () => {
    const html = '<h1>Heading</h1>';
    expect(getFirstParagraphFromHTML(html)).toBe('');
  });
});

describe('getURLsFromHTML', () => {
    it("getURLsFromHTML absolute", () => {
        const inputURL = "https://crawler-test.com";
        const inputBody = `<html><body><a href="/path/one"><span>Boot.dev</span></a></body></html>`;

        const actual = getURLsFromHTML(inputBody, inputURL);
        const expected = ["https://crawler-test.com/path/one"];

        expect(actual).toEqual(expected);
    });
});

describe('getImagesFromHTML', () => {
    it("getImagesFromHTML absolute", () => {
        const inputURL = "https://crawler-test.com";
        const inputBody = `<html><body><img src="/images/logo.png" alt="Logo"></body></html>`;

        const actual = getImagesFromHTML(inputBody, inputURL);
        const expected = ["https://crawler-test.com/images/logo.png"];

        expect(actual).toEqual(expected);
    });
});

describe('extractPageData', () => {
    it("extractPageData basic", () => {
    const inputURL = "https://crawler-test.com";
    const inputBody = `
        <html><body>
        <h1>Test Title</h1>
        <p>This is the first paragraph.</p>
        <a href="/link1">Link 1</a>
        <img src="/image1.jpg" alt="Image 1">
        </body></html>
    `;

    const actual = extractPageData(inputBody, inputURL);
    const expected = {
        url: "https://crawler-test.com",
        heading: "Test Title",
        first_paragraph: "This is the first paragraph.",
        outgoing_links: ["https://crawler-test.com/link1"],
        image_urls: ["https://crawler-test.com/image1.jpg"],
    };

    expect(actual).toEqual(expected);
    });
});
