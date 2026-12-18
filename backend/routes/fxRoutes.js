const express = require('express');
const router = express.Router();
const axios = require('axios');

router.get('/rates', async (req, res) => {
    try {
        // Fetching live exchange rates (base INR)
        // open.er-api.com is a free, no-key-required API.
        const response = await axios.get('https://open.er-api.com/v6/latest/INR');
        
        if (response.data && response.data.rates) {
            res.json(response.data.rates);
        } else {
            throw new Error("Invalid response from FX API");
        }
    } catch (error) {
        console.error('Error fetching FX rates:', error);
        // Fallback mock rates in case of API failure
        res.json({
            'USD': 0.012,
            'EUR': 0.011,
            'GBP': 0.0095,
            'AUD': 0.018,
            'CAD': 0.016,
            'INR': 1
        });
    }
});

module.exports = router;
