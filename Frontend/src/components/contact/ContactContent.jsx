import React, { useState } from 'react';
import EventTicketWidget from '../widgets/EventTicketWidget';
import { submitContactForm } from '../../services/contact.service';

const ContactUsContent = () => {
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();
        
        const formData = new FormData(event.target);
        const contactData = {
            name: formData.get('name') || '',
            email: formData.get('email') || '',
            subject: formData.get('subject') || 'General Inquiry',
            message: formData.get('message') || '',
            phone: formData.get('phone') || '',
        };

        setSubmitting(true);
        try {
            await submitContactForm(contactData);
            event.target.reset();
        } catch (error) {
            // Error is already handled in service with toast
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <>
            <div className="contact-page-sec pt-120 pb-100">
                <div className="container">
                    <div className="row">
                        <div className="col-lg-4">
                            <div className="contact-info">
                                <div className="how-to-help-box">
                                    <div className="help-box-item">
                                        <div className="help-box-icon">
                                            <img src="/img/icon/c_i_1.png" alt="Mission Mind Organization address location icon" />
                                        </div>
                                        <div className="help-box-text">
                                            <h2>address</h2>
                                            <p>15th House, 4th St, Qalai Fatullah, Kabul, Afghanistan</p>
                                        </div>
                                    </div>
                                    <div className="help-box-item">
                                        <div className="help-box-icon">
                                            <img src="/img/icon/c_i_2.png" alt="Mission Mind Organization phone contact icon" />
                                        </div>
                                        <div className="help-box-text">
                                            <h2>phone</h2>
                                            <p><a href="tel:+93779752121">+93 77 975 2121</a> , <a href="tel:+93788438438">+93 788 438 438</a></p>
                                        </div>
                                    </div>
                                    <div className="help-box-item">
                                        <div className="help-box-icon">
                                            <img src="/img/icon/c_i_3.png" alt="Mission Mind Organization email contact icon" />
                                        </div>
                                        <div className="help-box-text">
                                            <h2>e-mail</h2>
                                            <p><a href="mailto:info.missionmind@gmail.com">info.missionmind@gmail.com</a></p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-lg-8">
                            <div className="contact-page-map">
                                <iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d52043.85029634065!2d69.11120238564057!3d34.55683024266449!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x38d1697c1b5d9a5d%3A0x3d6e2e4f3e3e3e3e!2sKabul%2C%20Afghanistan!5e0!3m2!1sen!2sus!4v1234567890123!5m2!1sen!2sus" width="100%" height="310" style={{border:0}} allowFullScreen="" loading="lazy" referrerPolicy="no-referrer-when-downgrade"></iframe>
                            </div>
                        </div>
                        <div className="contact-page-form">
                            <div className="row">
                                <div className="col-lg-8">
                                    <div className="contact-field">
                                        <form onSubmit={handleSubmit}>
                                            <h2>send your message</h2>
                                            <div className="row">
                                                <div className="col-md-12 message-input">
                                                    <div className="single-input-field">
                                                        <textarea placeholder="Message" name='message' required></textarea>
                                                    </div>
                                                </div>
                                                <div className="col-sm-6 col-12">
                                                    <div className="single-input-field">
                                                        <input type="text" placeholder="Your Name" name='name' autoComplete='off' required />
                                                    </div>
                                                </div>
                                                <div className="col-sm-6 col-12">
                                                    <div className="single-input-field">
                                                        <input type="email" placeholder="Your E-mail" name='email' autoComplete='off' required />
                                                    </div>
                                                </div>
                                                <div className="col-md-12">
                                                    <div className="single-input-field">
                                                        <input type="text" placeholder="Subject (optional)" name='subject' autoComplete='off' />
                                                    </div>
                                                </div>
                                                <div className="col-md-12">
                                                    <div className="single-input-field">
                                                        <input type="tel" placeholder="Phone (optional)" name='phone' autoComplete='off' />
                                                    </div>
                                                </div>
                                                <div className="single-input-fieldsbtn">
                                                    <input type="submit" value={submitting ? "sending..." : "send now"} disabled={submitting} />
                                                </div>
                                            </div>
                                        </form>
                                    </div>
                                </div>
                                <div className="col-lg-4">
                                    <EventTicketWidget />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default ContactUsContent;