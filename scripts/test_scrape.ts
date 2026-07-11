import axios from 'axios';
import * as cheerio from 'cheerio';
import * as fs from 'fs';

async function testScrape() {
  const query = 'site:jsfirm.com';
  const url = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`;
  
  console.log(`Searching DuckDuckGo for: ${query}`);
  try {
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    });

    fs.writeFileSync('C:\\Users\\Admin\\.gemini\\antigravity\\brain\\63d6e2b4-2456-4426-888c-28d8b8f44e10\\scratch\\ddg_response.html', response.data);
    console.log('Saved response to scratch/ddg_response.html');

    const $ = cheerio.load(response.data);
    const links: string[] = [];

    // Let's log all links in the page to see what's there
    $('a').each((_, element) => {
      const href = $(element).attr('href');
      if (href) {
        links.push(href);
      }
    });

    console.log(`Found ${links.length} total anchor links.`);
  } catch (error: any) {
    console.error('Failed to scrape DuckDuckGo:', error.message);
  }
}

testScrape();
