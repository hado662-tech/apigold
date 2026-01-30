const { scrapeKimTin, scrapeSJC, scrapeDOJI, scrapeBTMC } = require('../utils/scrapers');
const cors = require('cors');

// Initialize CORS middleware
const corsMiddleware = cors({
    origin: '*', // Allow all origins, or restrict to specific domains if needed
    methods: ['GET', 'OPTIONS'],
});

function runMiddleware(req, res, fn) {
    return new Promise((resolve, reject) => {
        fn(req, res, (result) => {
            if (result instanceof Error) {
                return reject(result);
            }
            return resolve(result);
        });
    });
}

module.exports = async (req, res) => {
    // Run CORS
    await runMiddleware(req, res, corsMiddleware);

    try {
        // Run all scrapers in parallel
        const results = await Promise.all([
            scrapeKimTin(),
            scrapeSJC(),
            scrapeDOJI(),
            scrapeBTMC()
        ]);

        const response = {
            timestamp: new Date().toISOString(),
            data: results
        };

        res.status(200).json(response);
    } catch (error) {
        console.error('API Handler Error:', error);
        res.status(500).json({ error: 'Internal Server Error', details: error.message });
    }
};
