import React from 'react';
import './FaceRecognition.css';

const FaceRecognition = ({ boxes, imageUrl, isLoading }) => {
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
              onLoad={() => {
                // Trigger smooth animation when image loads
                const image = document.getElementById('inputimage');
                if (image) {
                  image.style.opacity = '1';
                }
              }}
              onError={() => {
                console.log('Image failed to load:', imageUrl);
              }}
              style={{
                transition: 'opacity 0.3s ease-in-out',
                opacity: imageUrl ? '1' : '0',
                maxWidth: '600px',
                maxHeight: '450px',
                width: 'auto',
                height: 'auto',
                objectFit: 'contain'
              }}
            />
            {boxes && boxes.length > 0 && !isLoading && boxes.map((box, index) => (
              <div 
                key={box.id || index}
                className='bounding-box' 
                style={{
                  top: box.topRow + 'px',
                  left: box.leftCol + 'px',
                  width: box.width + 'px',
                  height: box.height + 'px',
                  animationDelay: `${index * 0.1}s`
                }}
                title={`Face ${index + 1} (Confidence: ${Math.round((box.confidence || 0) * 100)}%)`}
              ></div>
            ))}
          </div>
        )}
        {!imageUrl && (
          <div className='placeholder-text'>
            <p>Enter an image URL above and click "Detect" to start face recognition</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default FaceRecognition;
