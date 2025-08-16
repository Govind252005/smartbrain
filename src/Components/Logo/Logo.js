import React from 'react';
import Tilt from 'react-parallax-tilt';

const Logo = () => {
  return (
    <div className="ma4 mt0 flex">
      <Tilt
        glareEnable={true}
        glareMaxOpacity={0.2}
        scale={1.1}
        tiltMaxAngleX={30}
        tiltMaxAngleY={30}
        transitionSpeed={1000}
        className="tilt-glow"
      >
        <div style={{
          width: '160px',
          height: '160px',
          borderRadius: '20px',
          background: 'linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%)',
          backdropFilter: 'blur(10px)',
          border: '2px solid rgba(255, 255, 255, 0.2)',
          boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '1.2rem',
          color: 'white',
          fontWeight: '600',
          textAlign: 'center',
        }}>
          <img
            src="/brainstorm.png"
            alt="Brainstorm"
            style={{
              width: '60px',
              height: '60px',
              marginBottom: '10px',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          />
        </div>
      </Tilt>
    </div>
  );
};

export default Logo;
