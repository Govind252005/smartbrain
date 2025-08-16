# CORS Solutions for Face Recognition App

## Problem
The network error "unable to connect to the face detection services" is likely caused by CORS (Cross-Origin Resource Sharing) restrictions when making API calls from your React app to the Clarifai API.

## Solutions Implemented

### 1. Proxy Configuration (Primary Solution)
- Added `"proxy": "https://api.clarifai.com"` to package.json
- Updated API calls to use relative URLs in development
- This should resolve most CORS issues during development

### 2. Environment Variables
- Created `.env` file for secure API key storage
- Updated code to use environment variables
- Added `.env` to .gitignore for security

### 3. Enhanced Error Handling
- Improved error messages with specific troubleshooting steps
- Better handling of different HTTP status codes
- More detailed console logging for debugging

## Manual CORS Workarounds (If proxy doesn't work)

### Option A: Browser Extension
Install a CORS browser extension:
1. Chrome: "CORS Unblock" or "Allow CORS"
2. Firefox: "CORS Everywhere"
3. Enable the extension and try again

### Option B: Disable CORS (Development Only)
Launch Chrome with disabled security:
```bash
chrome.exe --user-data-dir=/tmp/foo --disable-web-security
```

### Option C: Use Different Image URLs
Try using images from CORS-friendly sources:
- Unsplash: `https://images.unsplash.com/...`
- Pexels: `https://images.pexels.com/...`
- Direct image links from your own domain

### Option D: Backend Server (Production Solution)
Use the provided server.js file:
1. Install dependencies: `npm install express cors node-fetch`
2. Run server: `node server.js`
3. Update React app to use localhost:3001 for API calls

## Testing Steps
1. Restart your development server (Ctrl+C then npm start)
2. Open browser developer tools (F12)
3. Try submitting an image URL
4. Check console for detailed error messages
5. Verify network requests in Network tab

## Additional Tips
- Ensure your internet connection is stable
- Verify the image URL is accessible
- Check that your Clarifai API key is valid
- Try different browsers if one doesn't work
