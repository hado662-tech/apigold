const axios = require('axios');
const cheerio = require('cheerio');
const https = require('https');

// Create an agent to handle SSL issues if needed
const agent = new https.Agent({
    rejectUnauthorized: false
});

const HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
};

function cleanPrice(priceStr) {
    if (!priceStr) return 0;
    // Remove dots, commas, non-digit characters (keep decimal if structure implies it, but usually VN prices are integer or simple float)
    // VN formatting: 1.000.000 or 1,000,000. Usually dots for thousands.
    // Sometimes values are in 'thousands' unit (e.g. 7400 means 7.4 million). We need to standardize.
    // We will return the raw number found.
    const clean = priceStr.replace(/[^\d.,]/g, '').replace(/\./g, '').replace(',', '.'); // Assuming dot is thousand separator
    return parseFloat(clean) || 0;
}

// 1. Kim Tin
async function scrapeKimTin() {
    try {
        const { data } = await axios.get('https://kimtin.vn/', { headers: HEADERS, timeout: 10000 });
        const $ = cheerio.load(data);
        const results = [];

        // Kim Tin table structure: usually finding rows with specific text
        $('table tr').each((i, el) => {
            const cols = $(el).find('td');
            if (cols.length >= 3) {
                const name = $(cols[0]).text().trim();
                const buy = cleanPrice($(cols[2]).text()); // Adjust index based on visual inspection or test
                const sell = cleanPrice($(cols[3]).text());

                if (name && (buy || sell)) {
                    results.push({ name, buy, sell });
                }
            }
        });
        return { source: 'Kim Tin', data: results };
    } catch (error) {
        console.error('Kim Tin Error:', error.message);
        return { source: 'Kim Tin', error: error.message, data: [] };
    }
}

// 2. SJC
async function scrapeSJC() {
    try {
        // XML endpoint is often used by SJC: http://sjc.com.vn/xml/tygiavang.xml
        // Using HTTP as HTTPS often hangs for this specific XML endpoint
        const { data } = await axios.get('http://sjc.com.vn/xml/tygiavang.xml', {
            headers: HEADERS,
            timeout: 5000 // Short timeout to avoid blocking execution for too long
        });
        const $ = cheerio.load(data, { xmlMode: true });
        const results = [];

        $('item').each((i, el) => {
            const name = $(el).attr('type');
            const buy = parseFloat($(el).attr('buy'));
            const sell = parseFloat($(el).attr('sell'));

            if (name) results.push({ name, buy, sell });
        });

        return { source: 'SJC', data: results };
    } catch (error) {
        console.error('SJC Error:', error.message);
        return { source: 'SJC', error: error.message, data: [] };
    }
}

// 3. DOJI
async function scrapeDOJI() {
    try {
        const { data } = await axios.get('http://giavang.doji.vn/', { headers: HEADERS, timeout: 10000 });
        const $ = cheerio.load(data);
        const results = [];

        // Revised DOJI structure based on debug output
        $('table tr').each((i, el) => {
            const cols = $(el).find('td');
            // Structure: Name (td[0]) | Buy (td[1]) | Sell (td[2])
            if (cols.length >= 3) {
                const name = $(cols[0]).text().trim();
                const buy = cleanPrice($(cols[1]).text());
                const sell = cleanPrice($(cols[2]).text());

                // Filter out headers or empty rows
                if (name && !name.includes('SJC') && !name.includes('DOJI') && (buy > 0 || sell > 0)) {
                    results.push({ name, buy, sell });
                } else if (name && (buy > 0 || sell > 0)) {
                    results.push({ name, buy, sell });
                }
            }
        });
        return { source: 'DOJI', data: results };
    } catch (error) {
        console.error('DOJI Error:', error.message);
        return { source: 'DOJI', error: error.message, data: [] };
    }
}

// 4. BTMC (Bao Tin Minh Chau)
async function scrapeBTMC() {
    try {
        const { data } = await axios.get('https://btmc.vn/', { headers: HEADERS, timeout: 10000 });
        const $ = cheerio.load(data);
        const results = [];

        $('table tr').each((i, el) => {
            const cols = $(el).find('td');
            if (cols.length >= 3) {
                const name = $(cols[0]).text().trim();
                const buy = cleanPrice($(cols[2]).text());
                const sell = cleanPrice($(cols[3]).text());
                if (name && (buy || sell)) {
                    results.push({ name, buy, sell });
                }
            }
        });
        return { source: 'BTMC', data: results };
    } catch (error) {
        console.error('BTMC Error:', error.message);
        return { source: 'BTMC', error: error.message, data: [] };
    }
}

module.exports = { scrapeKimTin, scrapeSJC, scrapeDOJI, scrapeBTMC };
