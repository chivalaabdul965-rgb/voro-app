require('dotenv').config();
const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS so the frontend can communicate with this backend
app.use(cors());

// Parse JSON request bodies
app.use(express.json({ limit: '10mb' }));

// Set up a Rate Limiter to prevent attacks and crashes
// This limits each IP to 10 requests per 15 minutes
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10, // limit each IP to 10 requests per windowMs
    message: { error: 'Too many requests generated from this IP, please try again after 15 minutes.' }
});

// Apply rate limiting to the generation endpoint
app.use('/api/generate', limiter);

// Secure Generation Endpoint
app.post('/api/generate', async (req, res) => {
    try {
        const { prompt, vibe, imageBase64 } = req.body;
        
        // This is your secret key, safely hidden on the server!
        const API_KEY = process.env.FLA_API_KEY;

        if (!API_KEY) {
            return res.status(500).json({ error: 'Server misconfiguration: API key missing.' });
        }

        // ---------------------------------------------------------
        // TODO: ADD YOUR EXTERNAL API CALL HERE
        // You can make a fetch() request to Fal.ai, OpenAI, etc.
        // using the API_KEY, and then return the result to the user.
        // ---------------------------------------------------------
        
        // Simulating the API response for now
        console.log(`Received request for prompt: ${prompt}`);
        
        // Simulate a delay (representing external API call)
        await new Promise(resolve => setTimeout(resolve, 3500));

        // Return mock successful result
        res.json({
            success: true,
            images: [
                'https://images.unsplash.com/photo-1558244402-286dd748c593?q=80&w=800&h=1000&fit=crop',
                'https://images.unsplash.com/photo-1563240619-44ce02d8a264?q=80&w=800&h=1000&fit=crop',
                'https://images.unsplash.com/photo-1511556532299-8f662fc26c06?q=80&w=800&h=1000&fit=crop'
            ]
        });

    } catch (error) {
        console.error('Error during generation:', error);
        res.status(500).json({ error: 'An error occurred while processing your request.' });
    }
});

// For Vercel Serverless deployments, we export the app
module.exports = app;

// For local development, we listen on a port
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Server is running securely on http://localhost:${PORT}`);
    });
}
