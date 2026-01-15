import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import EventTicketWidget from "../widgets/EventTicketWidget";
import { submitContactForm } from "../../services/contact.service";

const ContactUsContent = () => {
  const { t, i18n } = useTranslation();
  const [submitting, setSubmitting] = useState(false);
  const isRTL = i18n.language === 'dr' || i18n.language === 'ps';

  // Set localized values for the event widget based on the current language
  const getLocalizedEventValues = () => {
    switch (i18n.language) {
      case 'dr': // Dari
        return {
          location: t('contact.widget.location', 'کابل، افغانستان'),
          date: t('contact.widget.date', '۱۰ دسمبر ۲۰۲۴'),
          time: t('contact.widget.time', '۱۰:۰۰ ق ظ')
        };
      case 'ps': // Pashto
        return {
          location: t('contact.widget.location', 'کابل، افغانستان'),
          date: t('contact.widget.date', '۱۰ دسمبر ۲۰۲۴'),
          time: t('contact.widget.time', '۱۰:۰۰ ق ظ')
        };
      default: // English
        return {
          location: t('contact.widget.location', 'Kabul, Afghanistan'),
          date: t('contact.widget.date', '10 Dec 2024'),
          time: t('contact.widget.time', '10:00 AM')
        };
    }
  };

  const localizedEventValues = getLocalizedEventValues();

  const handleSubmit = async (event) => {
    event.preventDefault();

    const formData = new FormData(event.target);
    const contactData = {
      name: formData.get("name") || "",
      email: formData.get("email") || "",
      subject: formData.get("subject") || t('contact.page.form.fields.defaultSubject', 'General Inquiry'),
      message: formData.get("message") || "",
      phone: formData.get("phone") || "",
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
  };

  return (
    <>
      <div className="contact-page-sec pt-120 pb-100">
        <div className="container">
          <div className="row">
            <div className="col-lg-4">
              <div className="contact-info">
                <div className={`how-to-help-box ${isRTL ? 'rtl-direction' : ''}`} style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
                  <div className={`help-box-item ${isRTL ? 'rtl-direction' : ''}`}>
                    <div className="help-box-icon">
                      <i className="fa-solid fa-location-dot" style={{ fontSize: '24px', color: '#007bff' }}></i>
                    </div>
                    <div className="help-box-text">
                      <h2>{t("contact.page.content.sections.office.title")}</h2>
                      <p>{t("contact.page.content.sections.office.address")}</p>
                    </div>
                  </div>
                  <div className={`help-box-item ${isRTL ? 'rtl-direction' : ''}`}>
                    <div className="help-box-icon">
                      <i className="fa-solid fa-phone" style={{ fontSize: '24px', color: '#007bff' }}></i>
                    </div>
                    <div className="help-box-text">
                      <h2>{t("contact.page.content.sections.phone.title")}</h2>
                      <p>
                        <a href={`tel:${t('contact.page.content.sections.phone.numberPrimary', '+93779752121')}`}>
                          {t('contact.page.content.sections.phone.numberPrimaryDisplay', '+93 77 975 2121')}
                        </a>
                        {" , "}
                        <a href={`tel:${t('contact.page.content.sections.phone.numberSecondary', '+93788438438')}`}>
                          {t('contact.page.content.sections.phone.numberSecondaryDisplay', '+93 788 438 438')}
                        </a>
                      </p>
                    </div>
                  </div>
                  <div className={`help-box-item ${isRTL ? 'rtl-direction' : ''}`}>
                    <div className="help-box-icon">
                      <i className="fa-solid fa-envelope" style={{ fontSize: '24px', color: '#007bff' }}></i>
                    </div>
                    <div className="help-box-text">
                      <h2>{t("contact.page.content.sections.email.title")}</h2>
                      <p>
                        <a href={`mailto:${t('contact.page.content.sections.email.email', 'contact@mmo.org.af')}`}>
                          {t('contact.page.content.sections.email.email', 'contact@mmo.org.af')}
                        </a>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-lg-8">
              <div className="contact-page-map">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d52043.85029634065!2d69.11120238564057!3d34.55683024266449!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x38d1697c1b5d9a5d%3A0x3d6e2e4f3e3e3e3e!2sKabul%2C%20Afghanistan!5e0!3m2!1sen!2sus!4v1234567890123!5m2!1sen!2sus"
                  width="100%"
                  height="310"
                  style={{ border: 0 }}
                  allowFullScreen=""
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                ></iframe>
              </div>
            </div>
            <div className="contact-page-form">
              <div className="row">
                <div className="col-lg-8">
                  <div className="contact-field">
                    <form onSubmit={handleSubmit}>
                      <h2>{t("contact.page.form.formTitle")}</h2>
                      <div className="row">
                        <div className="col-md-12 message-input">
                          <div className="single-input-field">
                            <textarea
                              placeholder={t(
                                "contact.page.form.fields.message"
                              )}
                              name="message"
                              required
                            ></textarea>
                          </div>
                        </div>
                        <div className="col-sm-6 col-12">
                          <div className="single-input-field">
                            <input
                              type="text"
                              placeholder={t(
                                "contact.page.form.fields.fullName"
                              )}
                              name="name"
                              autoComplete="off"
                              required
                            />
                          </div>
                        </div>
                        <div className="col-sm-6 col-12">
                          <div className="single-input-field">
                            <input
                              type="email"
                              placeholder={t("contact.page.form.fields.email")}
                              name="email"
                              autoComplete="off"
                              required
                            />
                          </div>
                        </div>
                        <div className="col-md-12">
                          <div className="single-input-field">
                            <input
                              type="text"
                              placeholder={t(
                                "contact.page.form.fields.subject"
                              )}
                              name="subject"
                              autoComplete="off"
                            />
                          </div>
                        </div>
                        <div className="col-md-12">
                          <div className="single-input-field">
                            <input
                              type="tel"
                              placeholder={t("contact.page.form.fields.phone")}
                              name="phone"
                              autoComplete="off"
                            />
                          </div>
                        </div>
                        <div className="single-input-fieldsbtn">
                          <input
                            type="submit"
                            value={
                              submitting
                                ? t('common.loading', 'Loading...')
                                : t('contact.page.form.fields.submit')
                            }
                            disabled={submitting}
                          />
                        </div>
                      </div>
                    </form>
                  </div>
                </div>
                <div className="col-lg-4">
                  <EventTicketWidget
                    location={localizedEventValues.location}
                    date={localizedEventValues.date}
                    time={localizedEventValues.time}
                    showWidget={true}
                  />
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
