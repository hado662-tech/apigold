const express = require('express');
const handler = require('./api/gold-prices');
const app = express();
const port = 3000;

// Serve static files from public directory
app.use(express.static('public'));

// Adapter to run Vercel serverless function in Express
app.get('/api/gold-prices', async (req, res) => {
    // Mock Vercel req/res objects if needed, but standard Express req/res are usually compatible enough for simple handlers
    await handler(req, res);
});

app.listen(port, () => {
    console.log(`Server running locally at http://localhost:${port}`);
    console.log(`API endpoint: http://localhost:${port}/api/gold-prices`);
    console.log(`Example page: http://localhost:${port}/usage_example.html`);
});
