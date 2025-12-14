import React, { useState } from 'react';
import ModalVideo from 'react-modal-video';
import { Link } from 'react-router-dom';

const Video = () => {

    const [isOpen, setOpen] = useState(false);

    return (
        <>
            <div className="vedio-sec">
                <div className="vedio-sec-overlay"></div>
                <div className="container">
                    <div className="row">
                        <div className="col-md-12">
                            <div className="vedio-button">
                                <ModalVideo channel='youtube' autoplay isOpen={isOpen} videoId="YzDz8g1z83U" onClose={() => setOpen(false)} />
                                <Link className="mfp-iframe vedio-play" onClick={() => setOpen(true)}>
                                    <i className="fa fa fa-play"></i></Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Video;