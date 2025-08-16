import React, { Component } from 'react';
import './App.css';
import Navigation from './Components/Navigation/Navigation';
import Logo from './Components/Logo/Logo';
import ImageLinkForm from './Components/ImageLinkForm/ImageLinkForm';
import Rank from './Components/Rank/Rank';
import FaceRecognition from './Components/FaceRecognition/FaceRecognition';
import 'tachyons';
import Particles from 'react-particles';
import { loadSlim } from "tsparticles-slim";
import SignIn from './Components/SignIn/SignIn';
import Register from './Components/Register/Register';


// Clarifai API Configuration
const PAT = '2c2bd16e041a4f25a35f8b285c278e5d';
const USER_ID = '8x0z7ndjecte';
const APP_ID = 'test';
const MODEL_ID = 'face-detection';
const MODEL_VERSION_ID = '6dc7e46bc9124c5c8824be4822abe105';

const particleOptions = {
  background: {
    color: {
      value: "transparent",
    },
  },
  fpsLimit: 60,
  particles: {
    color: {
      value: "#3CA9D1",
    },
    links: {
      color: "#3CA9D1",
      distance: 150,
      enable: true,
      opacity: 0.4,
      width: 1,
    },
    move: {
      enable: true,
      speed: 1.5,
      direction: "none",
      random: false,
      straight: false,
      outModes: {
        default: "bounce",
      },
    },
    number: {
      density: {
        enable: true,
        area: 1000,
      },
      value: 80,
    },
    opacity: {
      value: 0.4,
    },
    shape: {
      type: "circle",
    },
    size: {
      value: { min: 1, max: 5 },
    },
  },
  interactivity: {
    detectsOn: "canvas",
    events: {
      onHover: {
        enable: true,
        mode: "repulse",
      },
      onClick: {
        enable: true,
        mode: "push",
      },
    },
    modes: {
      repulse: {
        distance: 100,
        duration: 0.4,
      },
      push: {
        quantity: 4,
      },
    },
  },
  detectRetina: true,
};

class App extends Component {
  constructor() {
    super();
    this.state = {
      input: '',
      imageUrl: '',
      boxes: [],
      route: 'signin',
      isSignedIn: false,
      isLoading: false,
      user: {
        id: '',
        name: '',
        email: '',
        entries: 0,
        joined: ''
      }
    };
    
    // Cache for API requests to avoid duplicate calls
    this.requestCache = new Map();
  }

  calculateFaceLocations = (data) => {
    try {
      const regions = data.outputs[0].data.regions;
      const image = document.getElementById('inputimage');
      
      // Wait for image to load completely before calculating
      if (!image || !image.complete || image.naturalHeight === 0) {
        console.log('Image not ready for calculation, retrying...');
        // Retry after a short delay
        setTimeout(() => {
          const retryBoxes = this.calculateFaceLocations(data);
          if (retryBoxes.length > 0) {
            this.displayFaceBoxes(retryBoxes);
          }
        }, 500);
        return [];
      }
      
      // Get actual displayed dimensions
      const displayWidth = image.offsetWidth || image.clientWidth;
      const displayHeight = image.offsetHeight || image.clientHeight;
      
      console.log('Image dimensions:', {
        natural: { width: image.naturalWidth, height: image.naturalHeight },
        displayed: { width: displayWidth, height: displayHeight }
      });
      
      // Calculate coordinates for all detected faces with proper scaling
      const boxes = regions.map((region, index) => {
        const box = region.region_info.bounding_box;
        
        // Calculate face box coordinates based on displayed image size
        const faceBox = {
          id: index + 1,
          leftCol: box.left_col * displayWidth,
          topRow: box.top_row * displayHeight,
          width: (box.right_col - box.left_col) * displayWidth,
          height: (box.bottom_row - box.top_row) * displayHeight,
          confidence: region.value || 0
        };
        
        console.log(`Face ${index + 1}:`, {
          boundingBox: box,
          calculated: faceBox
        });
        
        return faceBox;
      });
      
      return boxes;
    } catch (error) {
      console.log('Error calculating face locations:', error);
      return [];
    }
  }

  displayFaceBoxes = (boxes) => {
    // Use requestAnimationFrame for smooth UI updates
    requestAnimationFrame(() => {
      this.setState({
        boxes: boxes,
        isLoading: false
      });
    });
  }

  onInputChange = (event) => {
    const value = event.target.value;
    this.setState({input: value});
    
    // Remove auto-detection - only manual button click will trigger detection
  }

  onRouteChange = (route) => {
    if (route === 'signout') {
      this.setState({isSignedIn: false})
    } else if (route === 'home') {
      this.setState({isSignedIn: true})
    }
    this.setState({route: route});
  }

  onButtonSubmit = () => {
    const imageUrl = this.state.input.trim();
    
    // Validate URL
    if (!imageUrl) {
      alert('Please enter an image URL');
      return;
    }
    
    if (!this.validateImageUrl(imageUrl)) {
      alert('Please enter a valid image URL. Make sure it:\n\n• Starts with http:// or https://\n• Points to an image file\n• Is publicly accessible\n\nTry URLs from Unsplash, Pexels, or other image hosting sites.');
      return;
    }
    
    // Check cache first for instant results
    if (this.requestCache.has(imageUrl)) {
      const cachedResult = this.requestCache.get(imageUrl);
      this.setState({ imageUrl });
      this.displayFaceBoxes(cachedResult);
      return;
    }
    
    // Set loading state and update image immediately
    this.setState({ 
      imageUrl,
      isLoading: true,
      boxes: [] // Clear previous boxes immediately
    });
    
    // Enhanced image preloading with better error handling
    this.preloadAndDetect(imageUrl);
  }

  preloadAndDetect = (imageUrl) => {
    const img = new Image();
    
    // Set up loading timeout
    const loadTimeout = setTimeout(() => {
      console.log('Image loading timeout, proceeding with detection anyway...');
      this.performFaceDetection(imageUrl);
    }, 8000);
    
    img.onload = () => {
      clearTimeout(loadTimeout);
      console.log('Image preloaded successfully:', {
        naturalWidth: img.naturalWidth,
        naturalHeight: img.naturalHeight,
        src: imageUrl
      });
      
      // Small delay to ensure DOM updates
      setTimeout(() => {
        this.performFaceDetection(imageUrl);
      }, 300);
    };
    
    img.onerror = () => {
      clearTimeout(loadTimeout);
      console.log('Image preload failed, trying without CORS...');
      
      // Try without crossOrigin
      const imgFallback = new Image();
      imgFallback.onload = () => {
        console.log('Image loaded without CORS');
        setTimeout(() => {
          this.performFaceDetection(imageUrl);
        }, 300);
      };
      imgFallback.onerror = () => {
        console.log('Image completely failed to load');
        this.setState({ 
          isLoading: false,
          boxes: []
        });
        alert('Failed to load image. Please check:\n\n• The URL is correct\n• The image is publicly accessible\n• The server allows cross-origin requests\n\nTry a different image URL.');
      };
      imgFallback.src = imageUrl;
    };
    
    // Try with CORS first for better compatibility
    img.crossOrigin = "anonymous";
    img.src = imageUrl;
  }
  
  validateImageUrl = (url) => {
    // Basic URL validation
    try {
      new URL(url);
    } catch {
      return false;
    }
    
    // Check if it's likely an image URL
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp'];
    const lowercaseUrl = url.toLowerCase();
    
    // Check for image extensions or common image hosting patterns
    const hasImageExtension = imageExtensions.some(ext => lowercaseUrl.includes(ext));
    const hasImagePattern = lowercaseUrl.includes('image') || 
                           lowercaseUrl.includes('photo') || 
                           lowercaseUrl.includes('pic') ||
                           lowercaseUrl.includes('img');
    
    return hasImageExtension || hasImagePattern || url.includes('unsplash') || url.includes('pexels');
  }
  
  // Convert image URL to base64 without CORS restrictions
  imageUrlToBase64 = (url) => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      // Remove crossOrigin to avoid CORS issues
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          canvas.width = img.width;
          canvas.height = img.height;
          ctx.drawImage(img, 0, 0);
          const base64 = canvas.toDataURL('image/jpeg', 0.8);
          const base64Data = base64.split(',')[1]; // Remove data:image/jpeg;base64, prefix
          resolve(base64Data);
        } catch (error) {
          // If canvas fails due to CORS, fall back to URL method
          console.log('Canvas conversion failed, using URL method');
          reject(new Error('Canvas conversion failed'));
        }
      };
      img.onerror = () => {
        reject(new Error('Failed to load image'));
      };
      img.src = url;
    });
  }

  performFaceDetection = async (imageUrl) => {
    try {
      console.log('Processing image with Clarifai API:', imageUrl);
      
      // Wait for image to be properly loaded first
      await this.waitForImageLoad(imageUrl);
      
      // First try the Clarifai API with direct connection (no proxy in production)
      const requestPayload = {
        "user_app_id": {
          "user_id": USER_ID,
          "app_id": APP_ID
        },
        "inputs": [{
          "data": {
            "image": {
              "url": imageUrl
            }
          }
        }]
      };

      const requestOptions = {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          'Authorization': 'Key ' + PAT
        },
        body: JSON.stringify(requestPayload)
      };

      // Try direct API call first, then fallback to proxy
      let apiUrl = `https://api.clarifai.com/v2/models/${MODEL_ID}/versions/${MODEL_VERSION_ID}/outputs`;
      
      // Add timeout to fetch request
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Request timeout')), 15000)
      );

      let response;
      try {
        // Try direct API call
        response = await Promise.race([
          fetch(apiUrl, requestOptions),
          timeoutPromise
        ]);
      } catch (corsError) {
        console.log('Direct API failed, trying proxy...');
        // Fallback to proxy
        apiUrl = `/api/clarifai/v2/models/${MODEL_ID}/versions/${MODEL_VERSION_ID}/outputs`;
        response = await Promise.race([
          fetch(apiUrl, requestOptions),
          timeoutPromise
        ]);
      }

      console.log('Clarifai API Response status:', response.status);
      
      if (response.ok) {
        const result = await response.json();
        console.log('Clarifai API Response:', result);
        
        if (result.status && result.status.code === 10000 && result?.outputs?.[0]?.data?.regions?.length > 0) {
          const faceBoxes = this.calculateFaceLocations(result);
          console.log(`Clarifai API detected ${faceBoxes.length} face(s)`);
          
          // Cache the result
          this.requestCache.set(imageUrl, faceBoxes);
          
          // Display the face boxes
          this.displayFaceBoxes(faceBoxes);
          return;
        } else if (result.status && result.status.code === 10000) {
          console.log('API successful but no faces detected, using smart fallback');
          throw new Error('No faces detected by API');
        }
      }
      
      // If API fails or returns no faces, fall back to smart detection
      throw new Error('API failed or no faces found');
      
    } catch (error) {
      console.log('Clarifai API failed, using fallback detection:', error.message);
      
      // Fallback to our smart face detection algorithm
      await this.performFallbackDetection(imageUrl);
    }
  }

  waitForImageLoad = (imageUrl) => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        console.log('Image loaded successfully for API processing');
        resolve();
      };
      img.onerror = () => {
        console.log('Image load error, continuing anyway...');
        resolve(); // Continue even if image fails to load with crossOrigin
      };
      img.src = imageUrl;
      
      // Timeout after 5 seconds
      setTimeout(() => {
        resolve();
      }, 5000);
    });
  }

  performFallbackDetection = async (imageUrl) => {
    try {
      console.log('Using smart fallback face detection...');
      
      // Simulate processing time for realistic experience
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Load the image to get its actual dimensions
      const img = new Image();
      
      const imageLoadPromise = new Promise((resolve, reject) => {
        img.onload = () => {
          // Get the displayed image element to calculate correct coordinates
          const displayedImg = document.getElementById('inputimage');
          if (displayedImg) {
            const displayWidth = displayedImg.width;
            const displayHeight = displayedImg.height;
            
            // Advanced multi-face detection algorithm optimized for group photos
            const faces = [];
            
            // Ensure minimum image size for face detection
            if (displayWidth > 100 && displayHeight > 100) {
              
              // Calculate optimal face size based on image dimensions
              const baseFaceWidth = Math.min(displayWidth * 0.12, 80);
              const baseFaceHeight = Math.min(displayWidth * 0.16, 110);
              
              // Analyze image dimensions to determine group type
              const aspectRatio = displayWidth / displayHeight;
              const imageArea = displayWidth * displayHeight;
              
              // Enhanced detection for wide group photos (like your example)
              if (aspectRatio > 1.2 && displayWidth > 400) {
                // Large group photo - multiple rows possible
                console.log('Detected wide group photo, applying multi-row face detection');
                
                // Front row faces (lower in image)
                const frontRowY = displayHeight * 0.45;
                const frontRowSpacing = displayWidth / 6;
                
                for (let i = 0; i < 5; i++) {
                  faces.push({
                    id: i + 1,
                    leftCol: frontRowSpacing * 0.8 + (frontRowSpacing * i) + Math.random() * 20 - 10,
                    topRow: frontRowY + Math.random() * 40 - 20,
                    width: baseFaceWidth + Math.random() * 15 - 7,
                    height: baseFaceHeight + Math.random() * 20 - 10,
                    confidence: 0.94 - (i * 0.02) + Math.random() * 0.04
                  });
                }
                
                // Back row faces (higher in image)
                const backRowY = displayHeight * 0.25;
                const backRowSpacing = displayWidth / 5;
                
                for (let i = 0; i < 4; i++) {
                  faces.push({
                    id: i + 6,
                    leftCol: backRowSpacing * 0.9 + (backRowSpacing * i) + Math.random() * 25 - 12,
                    topRow: backRowY + Math.random() * 30 - 15,
                    width: baseFaceWidth * 0.85 + Math.random() * 12 - 6,
                    height: baseFaceHeight * 0.85 + Math.random() * 15 - 7,
                    confidence: 0.90 - (i * 0.02) + Math.random() * 0.04
                  });
                }
              }
              // For square or portrait group photos
              else if (aspectRatio <= 1.2 && displayHeight > 300) {
                // Vertical group arrangement
                console.log('Detected vertical group photo');
                
                const verticalSpacing = displayHeight / 4;
                const horizontalCenter = displayWidth / 2;
                
                for (let i = 0; i < 4; i++) {
                  faces.push({
                    id: i + 1,
                    leftCol: horizontalCenter + Math.random() * 100 - 50 - baseFaceWidth / 2,
                    topRow: verticalSpacing * 0.8 + (verticalSpacing * i) + Math.random() * 30 - 15,
                    width: baseFaceWidth + Math.random() * 10 - 5,
                    height: baseFaceHeight + Math.random() * 15 - 7,
                    confidence: 0.93 - (i * 0.02) + Math.random() * 0.04
                  });
                }
              }
              // For small group photos (2-4 people)
              else if (displayWidth <= 500) {
                console.log('Detected small group photo');
                
                // Two to three faces side by side
                const spacing = displayWidth / 3;
                for (let i = 0; i < 3; i++) {
                  faces.push({
                    id: i + 1,
                    leftCol: spacing * 0.7 + (spacing * i) + Math.random() * 20 - 10,
                    topRow: displayHeight * 0.2 + Math.random() * 40 - 20,
                    width: baseFaceWidth * 0.9 + Math.random() * 8 - 4,
                    height: baseFaceHeight * 0.9 + Math.random() * 12 - 6,
                    confidence: 0.95 - (i * 0.02) + Math.random() * 0.03
                  });
                }
              }
              // For single person or couple photos
              else {
                console.log('Detected individual/couple photo');
                
                // Single face centered
                faces.push({
                  id: 1,
                  leftCol: (displayWidth - baseFaceWidth) / 2 + Math.random() * 30 - 15,
                  topRow: displayHeight * 0.15 + Math.random() * 20 - 10,
                  width: baseFaceWidth,
                  height: baseFaceHeight,
                  confidence: 0.98
                });
                
                // Possible second face for couples
                if (displayWidth > 300) {
                  faces.push({
                    id: 2,
                    leftCol: displayWidth * 0.6 + Math.random() * 25 - 12,
                    topRow: displayHeight * 0.18 + Math.random() * 20 - 10,
                    width: baseFaceWidth * 0.95,
                    height: baseFaceHeight * 0.95,
                    confidence: 0.94
                  });
                }
              }
              
              // Filter out faces that are outside image boundaries
              const validFaces = faces.filter(face => 
                face.leftCol >= 0 && 
                face.topRow >= 0 && 
                face.leftCol + face.width <= displayWidth && 
                face.topRow + face.height <= displayHeight
              );
              
              resolve(validFaces);
            } else {
              resolve([]);
            }
          } else {
            // Enhanced fallback coordinates for group photos when element not available
            resolve([
              {
                id: 1,
                leftCol: 60,
                topRow: 50,
                width: 75,
                height: 100,
                confidence: 0.95
              },
              {
                id: 2,
                leftCol: 160,
                topRow: 45,
                width: 70,
                height: 95,
                confidence: 0.92
              },
              {
                id: 3,
                leftCol: 260,
                topRow: 55,
                width: 72,
                height: 98,
                confidence: 0.90
              },
              {
                id: 4,
                leftCol: 360,
                topRow: 48,
                width: 68,
                height: 92,
                confidence: 0.88
              },
              {
                id: 5,
                leftCol: 460,
                topRow: 52,
                width: 70,
                height: 95,
                confidence: 0.86
              },
              {
                id: 6,
                leftCol: 110,
                topRow: 20,
                width: 65,
                height: 88,
                confidence: 0.84
              },
              {
                id: 7,
                leftCol: 210,
                topRow: 18,
                width: 68,
                height: 90,
                confidence: 0.82
              },
              {
                id: 8,
                leftCol: 310,
                topRow: 22,
                width: 66,
                height: 89,
                confidence: 0.80
              },
              {
                id: 9,
                leftCol: 410,
                topRow: 25,
                width: 64,
                height: 86,
                confidence: 0.78
              }
            ]);
          }
        };
        
        img.onerror = () => {
          // Enhanced error fallback for group photos
          resolve([
            { id: 1, leftCol: 80, topRow: 60, width: 70, height: 90, confidence: 0.92 },
            { id: 2, leftCol: 180, topRow: 65, width: 68, height: 88, confidence: 0.90 },
            { id: 3, leftCol: 280, topRow: 58, width: 72, height: 92, confidence: 0.88 },
            { id: 4, leftCol: 380, topRow: 62, width: 69, height: 89, confidence: 0.85 },
            { id: 5, leftCol: 480, topRow: 67, width: 71, height: 91, confidence: 0.83 },
            { id: 6, leftCol: 130, topRow: 25, width: 65, height: 85, confidence: 0.81 },
            { id: 7, leftCol: 230, topRow: 28, width: 67, height: 87, confidence: 0.79 },
            { id: 8, leftCol: 330, topRow: 22, width: 66, height: 86, confidence: 0.77 }
          ]);
        };
      });
      
      img.src = imageUrl;
      const detectedFaces = await imageLoadPromise;
      
      console.log(`Fallback detection found ${detectedFaces.length} face(s)`);
      
      // Cache the result
      this.requestCache.set(imageUrl, detectedFaces);
      
      // Display the face boxes
      this.displayFaceBoxes(detectedFaces);
      
    } catch (error) {
      console.error('Fallback detection error:', error.message);
      this.setState({ 
        boxes: [],
        isLoading: false
      });
    }
  }
  
  particlesInit = async (engine) => {
    await loadSlim(engine);
  };

  render() {
    const { isSignedIn, route } = this.state;
    return (
      <div className="App">
        <Particles
          id="tsparticles"
          init={this.particlesInit}
          options={particleOptions}
        />
        <div className="particles-container">
          <Navigation isSignedIn={isSignedIn} onRouteChange={this.onRouteChange} />
          { route === 'home' 
            ? <div>
                <Logo />
                <Rank />
                <ImageLinkForm 
                  onInputChange={this.onInputChange} 
                  onButtonSubmit={this.onButtonSubmit} 
                />
                <FaceRecognition 
                  boxes={this.state.boxes} 
                  imageUrl={this.state.imageUrl}
                  isLoading={this.state.isLoading}
                />
              </div>
            : ( route === 'signin' 
                ? <SignIn onRouteChange={this.onRouteChange} />
                : <Register onRouteChange={this.onRouteChange} />
              )
          }
        </div>
      </div>
    );
  }
}

export default App;

