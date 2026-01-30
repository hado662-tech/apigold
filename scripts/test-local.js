const { scrapeKimTin, scrapeSJC, scrapeDOJI, scrapeBTMC } = require('../utils/scrapers');

async function test() {
    console.log('--- Starting Local Test ---');
    const start = Date.now();

    const results = await Promise.all([
        scrapeKimTin(),
        scrapeSJC(),
        scrapeDOJI(),
        scrapeBTMC()
    ]);

    const end = Date.now();
    console.log(`\nCompleted in ${(end - start) / 1000}s`);

    results.forEach(res => {
        console.log(`\nSource: ${res.source}`);
        if (res.error) {
            console.error(`Error: ${res.error}`);
        } else {
            console.log(`Items found: ${res.data.length}`);
            if (res.data.length > 0) {
                console.log('Sample:', res.data[0]);
            } else {
                console.warn('Warning: No data found!');
            }
        }
    });
}

test();
