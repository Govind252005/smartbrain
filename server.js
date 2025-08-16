// Alternative solution: Create a simple Node.js server to handle API calls
// Save this as server.js in your project root and run with: node server.js

const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.REACT_APP_SERVER_PORT || 3004;

// Enable CORS for all routes
app.use(cors({
  origin: [
    `http://localhost:${process.env.PORT || 3002}`, 
    'http://localhost:3002',
    'http://localhost:3003'
  ],
  credentials: true
}));
app.use(express.json());

// Serve static files from React build
app.use(express.static(path.join(__dirname, 'build')));

// Clarifai API proxy endpoint
app.post('/api/clarifai/face-detection', async (req, res) => {
  try {
    const { imageUrl } = req.body;
    
    const PAT = process.env.CLARIFAI_PAT || '2c2bd16e041a4f25a35f8b285c278e5d';
    const USER_ID = process.env.CLARIFAI_USER_ID || '8x0z7ndjecte';
    const APP_ID = process.env.CLARIFAI_APP_ID || 'test';
    const MODEL_ID = 'face-detection';
    const MODEL_VERSION_ID = '6dc7e46bc9124c5c8824be4822abe105';

    console.log('Processing image:', imageUrl);

    const raw = JSON.stringify({
      "user_app_id": {
        "user_id": USER_ID,
        "app_id": APP_ID
      },
      "inputs": [
        {
          "data": {
            "image": {
              "url": imageUrl
            }
          }
        }
      ]
    });

    const requestOptions = {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'Authorization': 'Key ' + PAT
      },
      body: raw
    };

    const response = await fetch(`https://api.clarifai.com/v2/models/${MODEL_ID}/versions/${MODEL_VERSION_ID}/outputs`, requestOptions);
    const result = await response.json();

    console.log('Clarifai API Response:', response.status, result.status?.description || '');

    if (!response.ok) {
      return res.status(response.status).json({ error: 'Clarifai API error', details: result });
    }

    res.json(result);
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ error: 'Internal server error', message: error.message });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running', port: PORT });
});

// Catch all handler for React Router
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'build', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📱 React app should be running on port ${process.env.PORT || 3002}`);
});

module.exports = app;
