import React from 'react';

const BackgroundImage = () => {
    return (
        <>
            <div className="backgorund-image">
                <div className="backgorund-image-overlay"></div>
                <img className="img-fluid" src="/img/background/background-img.jpg" alt="backgroundThumb" />
            </div>
        </>
    );
};

export default BackgroundImage;