import React from 'react';
import { Link } from 'react-router-dom';

const EventTicketWidget = () => {
    return (
        <>
            <div className="event-ticket-widget">
                <div className="support-widget">
                    <img src="/img/others/acdo-contact-ticket.jpg" alt="MMO Contact Us - Mission Mind Organization Afghanistan" />
                    <div className="support-widget-overlay">
                        <div className="support-widget-wrapper">
                            <div className="support-widget-text">
                                <div id="countdown_time"></div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="feature-event-text">
                    <div className="row align-items-center">
                        <div className="col-xl-6 col-12">
                            <div className="event-meta">
                                <ul>
                                    <li><i className="fa fa-map-marker"></i>Kabul, Afghanistan</li>
                                    <li><i className="fa fa-calendar"></i>10 Dec 2024</li>
                                    <li><i className="fa-regular fa-clock"></i>10:00 AM</li>
                                </ul>
                            </div>
                        </div>
                        <div className="col-xl-6 col-12">
                            <div className="event-button">
                                <Link to="/donation">Learn More</Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default EventTicketWidget;