import { argv } from 'node:process'
import { crawlSiteAsync } from './crawl.js';
import { writeJSONReport } from './report.js';

async function main(){
    if (argv.length !== 5) {
        console.error('usage: npm run start <URL> <maxConcurrency> <maxPages>');
        process.exit(1);
    }

    const url = argv[2];
    const maxConcurrency = parseInt(argv[3], 10);
    const maxPages = parseInt(argv[4], 10);

    console.log(`Crawling URL: ${url}`);
    try {        
        const pages = await crawlSiteAsync(url, maxConcurrency, maxPages);
        console.log(`Successfully crawled ${Object.keys(pages).length} pages`);
        const firstPage = Object.values(pages)[0];
        if (firstPage) {
            console.log(`First page record: ${firstPage["url"]} - ${firstPage["heading"]}`);
        }
        writeJSONReport(pages);
        console.log('Report written to report.json');
    } catch (error) {
        console.error(`Error crawling ${url}: ${error}`);
        process.exit(1);
    }
}

main();