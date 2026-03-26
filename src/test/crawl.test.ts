import { describe, expect, it} from 'vitest';
import { normalizeUrl } from '../crawl.js';

describe('normalizeUrl', () => {
   it('should return a normalized URL #1', () => {
    const url = 'https://www.boot.dev/blog/path/';
    const expected = 'www.boot.dev/blog/path';
    expect(normalizeUrl(url)).toBe(expected);
  });

  it('should return a normalized URL #2', () => {
    const url = 'https://www.boot.dev/blog/path';
    const expected = 'www.boot.dev/blog/path';
    expect(normalizeUrl(url)).toBe(expected);
  });

  it('should return a normalized URL #3', () => {
    const url = 'http://www.boot.dev/blog/path/';
    const expected = 'www.boot.dev/blog/path';
    expect(normalizeUrl(url)).toBe(expected);
  });

  it('should return a normalized URL #4', () => {
    const url = 'http://www.boot.dev/blog/path';
    const expected = 'www.boot.dev/blog/path';
    expect(normalizeUrl(url)).toBe(expected);
  });

  it('should error on invalid URL', () => {
    const url = 'invalid-url';
    expect(() => normalizeUrl(url)).toThrow();
  });
});