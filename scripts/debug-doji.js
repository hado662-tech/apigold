const axios = require('axios');
const cheerio = require('cheerio');

async function debug() {
    console.log('Fetching DOJI...');
    const { data } = await axios.get('http://giavang.doji.vn/');
    const $ = cheerio.load(data);

    console.log('Table rows:', $('table tr').length);
    $('table tr').slice(0, 5).each((i, el) => {
        console.log(`Row ${i}:`, $(el).html().replace(/\s+/g, ' '));
        console.log(`Cells:`, $(el).find('td').length);
    });
}

debug();
