import React from 'react';

const Navigation = ({ onRouteChange, isSignedIn }) => {
    if (isSignedIn) {
        return (
            <nav style={{display: 'flex', justifyContent: 'flex-end'}}>
                <p 
                    onClick={() => onRouteChange('signout')}
                    className='f3 link dim black underline pa3 pointer'
                    style={{
                        color: 'white',
                        textShadow: '0 2px 4px rgba(0,0,0,0.3)',
                        cursor: 'pointer'
                    }}
                >
                    Sign Out
                </p>
            </nav>
        );
    } else {
        return (
            <nav style={{display: 'flex', justifyContent: 'flex-end'}}>
                <p 
                    onClick={() => onRouteChange('signin')}
                    className='f3 link dim black underline pa3 pointer'
                    style={{
                        color: 'white',
                        textShadow: '0 2px 4px rgba(0,0,0,0.3)',
                        cursor: 'pointer'
                    }}
                >
                    Sign In
                </p>
            </nav>
        );
    }
}

export default Navigation;