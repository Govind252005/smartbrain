import React from 'react';
import './FaceRecognition.css';

const FaceRecognition = ({ boxes, imageUrl, isLoading }) => {
  const handleImageLoad = () => {
    const image = document.getElementById('inputimage');
    if (image) {
      image.style.opacity = '1';
      console.log('Image displayed:', {
        offsetWidth: image.offsetWidth,
        offsetHeight: image.offsetHeight,
        naturalWidth: image.naturalWidth,
        naturalHeight: image.naturalHeight
      });
    }
  };

  const handleImageError = (e) => {
    console.log('Image failed to load:', imageUrl);
    console.error('Image error:', e);
  };

  return (
    <div className='center ma'>
      <div className='absolute mt2'>
        {imageUrl && (
          <div className='face-recognition'>
            {isLoading && (
              <div className='loading-overlay'>
                <div className='loading-spinner'></div>
                <p>Detecting faces...</p>
              </div>
            )}
            <img 
              id='inputimage' 
              alt='Face detection input' 
              src={imageUrl}
              onLoad={handleImageLoad}
              onError={handleImageError}
              style={{
                transition: 'opacity 0.3s ease-in-out',
                opacity: '0',
                maxWidth: '600px',
                maxHeight: '450px',
                width: 'auto',
                height: 'auto',
                objectFit: 'contain',
                display: 'block'
              }}
            />
            {boxes && boxes.length > 0 && !isLoading && (
              <div className="face-boxes-container">
                {boxes.map((box, index) => (
                  <div 
                    key={box.id || index}
                    className='bounding-box' 
                    style={{
                      position: 'absolute',
                      top: box.topRow + 'px',
                      left: box.leftCol + 'px',
                      width: box.width + 'px',
                      height: box.height + 'px',
                      animationDelay: `${index * 0.1}s`
                    }}
                  >
                  </div>
                ))}
              </div>
            )}
            {!isLoading && boxes && boxes.length === 0 && imageUrl && (
              <div className="no-faces-message">
                <p>No faces detected in this image. Try a different image with clearly visible faces.</p>
              </div>
            )}
          </div>
        )}
        {!imageUrl && (
          <div className='placeholder-text'>
            <p>Enter an image URL above and click "Detect" to start face recognition</p>
            <small>Try images from Unsplash, Pexels, or other public image sources</small>
          </div>
        )}
      </div>
    </div>
  );
}

export default FaceRecognition;
