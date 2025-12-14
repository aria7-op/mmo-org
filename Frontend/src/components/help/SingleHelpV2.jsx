import React from 'react';

const SingleHelpV2 = ({ help }) => {
    const { icon, title1, title2 } = help;

    return (
        <>
            <div className="help-box-item">
                <div className="help-box-icon">
                    <img src={`img/icon/${icon}`} alt="icon" />
                </div>
                <div className="help-box-text">
                    <h2>{title1}</h2>
                    <p>{title2}</p>
                </div>
            </div>
        </>
    );
};

export default SingleHelpV2;