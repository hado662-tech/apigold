const axios = require('axios');
const cheerio = require('cheerio');
const https = require('https');

const agent = new https.Agent({
    rejectUnauthorized: false
});

async function inspectDOJI() {
    console.log('\n--- Deep Inspecting DOJI ---');
    try {
        const { data } = await axios.get('https://doji.vn/bang-gia-vang/', { // DOJI often has a specific price page
            headers: { 'User-Agent': 'Mozilla/5.0' },
            httpsAgent: agent
        });
        const $ = cheerio.load(data);
        console.log('Title:', $('title').text());

        // Search for pricing elements
        // Common patterns: searching for text "SJC", "AVPL"
        $('body').find('*').each((i, el) => {
            const text = $(el).text().trim();
            if (text.includes('SJC') && text.includes('Mua vào') && text.length < 200) {
                console.log('Found potential container:', $(el).attr('class'), text.substring(0, 50));
            }
        });

    } catch (e) {
        console.log('DOJI main page error:', e.message);
    }
}

async function inspectSJC() {
    console.log('\n--- Deep Inspecting SJC ---');
    try {
        // XML endpoint is often used by SJC: https://sjc.com.vn/xml/tygiavang.xml
        const { data } = await axios.get('https://sjc.com.vn/xml/tygiavang.xml', {
            headers: { 'User-Agent': 'Mozilla/5.0' },
            httpsAgent: agent,
            timeout: 15000
        });
        console.log('SJC XML length:', data.length);
        console.log('SJC XML preview:', data.substring(0, 200));
    } catch (e) {
        console.error('SJC XML error:', e.message);
        // Fallback to main site
        try {
            const { data } = await axios.get('https://sjc.com.vn/', {
                headers: { 'User-Agent': 'Mozilla/5.0' },
                httpsAgent: agent
            });
            console.log('SJC Main site fetched. Title:', cheerio.load(data)('title').text());
        } catch (e2) {
            console.error('SJC Main site error:', e2.message);
        }
    }
}

async function run() {
    await inspectDOJI();
    await inspectSJC();
}

run();
