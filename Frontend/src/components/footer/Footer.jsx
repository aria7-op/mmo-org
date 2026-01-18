import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import SocialShare from "../others/SocialShare";
import { useTranslation } from "react-i18next";
import { subscribeNewsletter } from "../../services/newsletter.service";
import { getEncryptedRoute } from "../../utils/urlEncryption";
import {
  IMAGE_BASE_URL,
  API_BASE_URL,
  API_ENDPOINTS,
} from "../../config/api.config";

const Footer = () => {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === "dr" || i18n.language === "ps";
  const [submitting, setSubmitting] = useState(false);
  const [logoUrl, setLogoUrl] = useState(
    `${IMAGE_BASE_URL}/logo/footer_logo.png`
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogo = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.ABOUT}`);
        const data = await response.json();

        if (data.success && data.data?.logoUrl) {
          setLogoUrl(data.data.logoUrl);
        }
      } catch (error) {
        console.error("Error fetching footer logo:", error);
        // Keep default logo on error
      } finally {
        setLoading(false);
      }
    };

    fetchLogo();
  }, []);

  const handleNewsletterSubmit = async (event) => {
    event.preventDefault();

    const formData = new FormData(event.target);
    const email = formData.get("email");

    if (!email) {
      return;
    }

    setSubmitting(true);
    try {
      await subscribeNewsletter({
        email,
        preferences: {
          events: true,
          news: true,
          programs: true,
        },
      });
      event.target.reset();
    } catch (error) {
      // Error is already handled in service with toast
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <footer
        className={isRTL ? "rtl-direction" : ""}
        style={{ direction: isRTL ? "rtl" : "ltr" }}
      >
        <div className="footer-overlay"></div>
        <div className="footer-sec" style={{ padding: '60px 20px 40px 20px' }}>
          <div className="container" style={{ margin: '0 auto', padding: '0 15px' }}>
            <div className="row" style={{ justifyContent: 'center' }}>
              <div className="col-lg-3 col-md-6 col-sm-6">
                <div className="footer-wedget-one">
                  <Link to='/'>
                    <img
                      src={logoUrl}
                      alt={t("footer.logoAlt")}
                      style={{
                        maxHeight: "60px",
                        width: "auto",
                        objectFit: "contain",
                        transition: "opacity 0.3s ease",
                        marginBottom: "15px",
                      }}
                      onError={(e) => {
                        // Fallback to default footer logo if API logo fails
                        e.target.src = `${IMAGE_BASE_URL}/logo/footer_logo.png`;
                      }}
                    />
                  </Link>
                  <h3 style={{ color: '#fff', fontSize: '18px', fontWeight: '600', marginBottom: '15px', fontStyle: 'italic' }}>
                    Empowering minds, building future
                  </h3>
                  <p>{t("footer.description")}</p>
                  <div className="footer-social-profile">
                    <SocialShare />
                  </div>
                </div>
              </div>
              <div className="col-lg-3 col-md-6 col-sm-6">
                <div className="footer-widget-menu">
                  <h2>About MMO</h2>
                  <ul>
                    <li>
                      <Link to='/about/organization-profile'>Organization Profile</Link>
                    </li>
                    <li>
                      <Link to='/contact'>MMO Offices</Link>
                    </li>
              
                    <li>
                      <Link to='/what-we-do' style={{ whiteSpace: 'nowrap' }}>Our Core Competencies</Link>
                    </li>
                    <li>
                      <Link to='/resources/annual-reports'>MMO Annual Reports</Link>
                    </li>
                    <li>
                      <Link to='/resources/jobs'>Careers @MMO</Link>
                    </li>
                  </ul>
                </div>
              </div>
                <div className="col-lg-3 col-md-6 col-sm-6">
                <div className="footer-widget-menu">
                  <h2>Quick Links</h2>
                  <ul>
               
                    <li><Link to='/what-we-do'>What We Do</Link></li>
                    <li><Link to='/programs'>Our Programs</Link></li>
                    <li><Link to='/resources'>Resources</Link></li>
                    <li><Link to='/donation'>Donate</Link></li>
                    <li><Link to='/volunteer'>Volunteer</Link></li>
                  </ul>
                </div>
              </div>
              <div className="col-lg-3 col-md-6 col-sm-6">
                <div className="footer-widget-menu complaints-section">
                  <h2>Complaints & Feedback</h2>
                  <ul>
                    <li>
                      <Link to='/complaints-feedback'>
                        Submit Feedback
                      </Link>
                    </li>
                    <li>
                      <Link to='/complaints-feedback'>
                        File a Complaint
                      </Link>
                    </li>
                    <li>
                      <Link to='/complaints-feedback'>
                        Report Misconduct
                      </Link>
                    </li>
                    <li>
                      <Link to='/ethics-compliance'>
                        Ethics & Compliance
                      </Link>
                    </li>
                    <li>
                      <Link to='/complaints-feedback'>
                        Whistleblower Protection
                      </Link>
                    </li>
                    <li>
                      <Link to='/complaints-feedback'>
                        Response Timeline
                      </Link>
                    </li>
                    <li>
                      <a href="mailto:complaints@missionmind.org">
                        complaints@missionmind.org
                      </a>
                    </li>
                  </ul>
                </div>
              </div>
              <div className="col-lg-3 col-md-6 col-sm-6">
                <div className="bussiness-time">
                  <h2>{t("footer.contactInfo")}</h2>
                  <ul>
                    <li className="">
                      <Link to='/contact'>{t("footer.needHelp")}</Link>
                    </li>
                    <li>
                      <a
                        href="https://wa.me/93779752121"
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ display: 'flex', alignItems: 'center', gap: '5px' }}
                      >
                        <i className="fab fa-whatsapp" style={{ color: '#25D366', fontSize: '14px' }}></i>
                        {t("footer.whatsAppBusiness")}
                      </a>
                    </li>
                    <li>
                      <a
                        href="https://m.me/MissionMindOrg"
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ display: 'flex', alignItems: 'center', gap: '5px' }}
                      >
                        <i className="fab fa-facebook-messenger" style={{ color: '#0084FF', fontSize: '14px' }}></i>
                        {t("footer.facebookMessenger")}
                      </a>
                    </li>
                    <li style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <i className="fas fa-envelope" style={{ color: '#2c3e50', fontSize: '14px' }}></i>
                      <span>{t("footer.email")}:</span>{" "}
                      <a href="mailto:info.missionmind@gmail.com">
                        info.missionmind@gmail.com
                      </a>
                    </li>
                    <li style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <i className="fas fa-phone" style={{ color: '#2c3e50', fontSize: '14px' }}></i>
                      <a href="tel:+93779752121">
                        +93 77 975 2121
                      </a>
                    </li>
                  </ul>
                </div>
              </div>
          </div>

          </div>
        </div>
        <div className="footer-bottom-sec" style={{ padding: '20px 20px' }}>
          <div className="container" style={{ margin: '0 auto', padding: '0 15px' }}>
            <div className="row">
              <div className="col-md-12">
                <div className="copy-right" style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px' }}>
                  <p style={{ margin: 0, whiteSpace: 'nowrap' }}>
                    &copy; {new Date().getFullYear()}{" "}
                    <span>
                      <Link to='/'>Mission Mind Organization (MMO),</Link>
                    </span>{" "}
                    {t("footer.rightsReserved")} {t("footer.poweredBy")}:{" "}
                    <Link
                      to="https://ariadelta.com"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Aria Delta Consulting Group
                    </Link>
                  </p>
                  <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'nowrap', whiteSpace: 'nowrap' }}>
                    <Link to='/terms-of-use' style={{ margin: '0 8px', color: '#fff', textDecoration: 'none' }}>Terms of Use</Link>
                    <span style={{ color: '#fff' }}>|</span>
                    <Link to='/privacy-policy' style={{ margin: '0 8px', color: '#fff', textDecoration: 'none' }}>Privacy</Link>
                    <span style={{ color: '#fff' }}>|</span>
                    <Link to='/cookies-settings' style={{ margin: '0 8px', color: '#fff', textDecoration: 'none' }}>Cookies</Link>
                    <span style={{ color: '#fff' }}>|</span>
                    <Link to='/sitemap' style={{ margin: '0 8px', color: '#fff', textDecoration: 'none' }}>Sitemap</Link>
                    <span style={{ color: '#fff' }}>|</span>
                    <Link to='/faq' style={{ margin: '0 8px', color: '#fff', textDecoration: 'none' }}>FAQ</Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
};

export default Footer;
