const axios = require('axios');
const cheerio = require('cheerio');
const https = require('https');

const agent = new https.Agent({
    rejectUnauthorized: false
});

const HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.9,vi;q=0.8',
    'Cache-Control': 'no-cache',
    'Pragma': 'no-cache'
};

async function run() {
    // 1. DOJI Subdomain
    try {
        console.log('Checking http://giavang.doji.vn/ ...');
        const { data } = await axios.get('http://giavang.doji.vn/', { headers: HEADERS, timeout: 5000 });
        console.log('DOJI Subdomain Title:', cheerio.load(data)('title').text());
        // Check for price rows
        const $ = cheerio.load(data);
        const rows = $('table tr').length; // specific structure check
        console.log(`DOJI Subdomain found ${rows} rows in tables.`);
    } catch (e) {
        console.log('DOJI Subdomain error:', e.message);
    }

    // 2. SJC (HTTP vs HTTPS)
    try {
        console.log('Checking http://sjc.com.vn/xml/tygiavang.xml ...');
        const { data } = await axios.get('http://sjc.com.vn/xml/tygiavang.xml', { headers: HEADERS, timeout: 5000 });
        console.log('SJC HTTP XML success. Length:', data.length);
    } catch (e) {
        console.log('SJC HTTP XML error:', e.message);
    }

    try {
        console.log('Checking https://sjc.com.vn/gia-vang-sjc ...');
        const { data } = await axios.get('https://sjc.com.vn/gia-vang-sjc', { headers: HEADERS, httpsAgent: agent, timeout: 15000 });
        console.log('SJC Web Page Title:', cheerio.load(data)('title').text());
    } catch (e) {
        console.log('SJC Web Page error:', e.message);
    }
}

run();
