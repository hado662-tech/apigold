const axios = require('axios');
const cheerio = require('cheerio');

const SITES = [
    { name: 'Kim Tin', url: 'https://kimtin.vn/' },
    { name: 'SJC', url: 'https://sjc.com.vn/' },
    { name: 'DOJI', url: 'https://doji.vn/' },
    { name: 'BTMC', url: 'https://btmc.vn/' }
];

async function inspect(site) {
    try {
        console.log(`\n--- Inspecting ${site.name} (${site.url}) ---`);
        const { data } = await axios.get(site.url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            },
            timeout: 10000
        });
        const $ = cheerio.load(data);

        console.log(`Title: ${$('title').text().trim()}`);
        
        // Find tables
        const tables = $('table');
        console.log(`Found ${tables.length} tables.`);
        tables.each((i, el) => {
            const preview = $(el).text().replace(/\s+/g, ' ').substring(0, 100);
            console.log(`Table ${i}: ${preview}...`);
        });

        // specific hints
        if (site.name === 'SJC') {
             // SJC often has an XML link or specific table class
             console.log('SJC specific: ' + $('.prices').length + ' .prices elements');
        }
    } catch (error) {
        console.error(`Error fetching ${site.name}:`, error.message);
    }
}

async function run() {
    for (const site of SITES) {
        await inspect(site);
    }
}

run();
