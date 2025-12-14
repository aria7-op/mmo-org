import React from 'react';
import { HashLink as Link } from 'react-router-hash-link';
import EventSpeaker from './EventSpeaker';

const EventDetailsContent = () => {
    return (
        <>
            <div className="event-sec pt-120">
                <div className="container">
                    <div className="row">
                        <div className="col-md-12">
                            <div className="event-inner">
                                <div className="event-img">
                                    <img src="img/event/event_details.jpg" alt="event_thumb" />
                                    <div className="event-img-overlay"></div>
                                </div>
                                <div className="event-text">
                                    <h2><Link to="#">clean water for child</Link></h2>
                                    <p>Lorem ipsum dolor sit amet, leo nulla condimentum dui eleifend in magna, suscipit ac neque ac egestas, quisque nibh donec eleifend etiam eu. Praesent tellus aliquet pharetra nisl, fringilla per vehicula urna turpis, ut odio lorem accumsan laoreet augue, felis in ac aliquid, nullam odio est. Hendrerit metus vivamus posuere ut non nec, amet rem et id porta sit, aliquam volutpat, sed nam. Porttitor tincidunt lorem quis pulvinar faucibus, id vel ac. Vel mauris vivamus et ac, sit nunc molestie lorem adipiscing magnis, velit aliquet tempor vel. Bibendum erat facilisis volutpat nunc, integer erat amet ante ante ac tortor. A orci netus volutpat metus. Scelerisque faucibus vel urna, arcu exercitation sollicitudin at fusce ipsum. Sed sed, neque in vitae tellus orci. Nascetur aliquam cum. Nec eget nunc luctus ipsum, urna platea ac mauris pellentesque quisque, id lacus mauris. Tincidunt </p>
                                    <p>Lorem ipsum dolor sit amet, leo nulla condimentum dui eleifend in magna, suscipit ac neque ac egestas, quisque nibh donec eleifend etiam eu. Praesent tellus aliquet pharetra nisl, fringilla per vehicula urna turpis, ut odio lorem accumsan laoreet augue, felis in ac aliquid, nullam odio est. Hendrerit metus vivamus posuere ut non nec, amet rem et id porta sit, aliquam volutpat, sed nam. Porttitor tincidunt lorem quis pulvinar faucibus, id vel ac. Vel mauris vivamus et ac, sit nunc molestie lorem adipiscing magnis, velit aliquet tempor vel. Bibendum erat facilisis volutpat nunc, integer erat amet ante ante ac tortor. A orci netus volutpat metus. Scelerisque faucibus vel urna, arcu exercitation sollicitudin a</p>
                                </div>
                            </div>
                            <EventSpeaker />
                        </div>
                        <div className="col-md-12">
                            <div className="map-location">
                                <iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d503103.25504622894!2d-118.94592338887756!3d34.065964560335836!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x80c2c75ddc27da13%3A0xe22fdf6f254608f4!2z4Kay4Ka4IOCmj-CmnuCnjeCmnOCnh-CmsuCnh-CmuCwg4KaV4KeN4Kav4Ka-4Kay4Ka_4Kar4KeL4Kaw4KeN4Kao4Ka_4Kav4Ka84Ka-LCDgpq7gpr7gprDgp43gppXgpr_gpqgg4Kav4KeB4KaV4KeN4Kak4Kaw4Ka-4Ka34KeN4Kaf4KeN4Kaw!5e0!3m2!1sbn!2sbd!4v1497798250780" width="100%" height="450" allowFullScreen></iframe>
                                <div className="map-location-overlay">
                                    <p>day  01 : 16 dec 23</p>
                                    <p>time  : 10 : 00am - 12 : 00pm</p>
                                    <p>venue : uttarkhan city home </p>
                                    <p>event categorie : charity</p>
                                    <p>phone : <a href="tel:+8801684635814" className='text-light'>+8801684635814</a></p>
                                    <Link to="#" className='ticket-btn'>buy ticket</Link>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </>
    );
};

export default EventDetailsContent;