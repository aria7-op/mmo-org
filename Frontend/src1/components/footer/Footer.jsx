import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import SocialShare from "../others/SocialShare";
import { useTranslation } from "react-i18next";
import { subscribeNewsletter } from "../../services/newsletter.service";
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
        <div className="footer-sec">
          <div className="container position-relative">
            <div className="row">
              <div className="col-lg-4 col-sm-6">
                <div className="footer-wedget-one">
                  <Link to="/">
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
                  <p>{t("footer.description")}</p>
                  <div className="footer-social-profile">
                    <SocialShare />
                  </div>
                </div>
              </div>
              <div className="col-lg-2 col-sm-6">
                <div className="footer-widget-menu">
                  <h2>{t("footer.quickLinks")}</h2>
                  <ul>
                    <li>
                      <Link to="/programs/sitc">{t("footer.programs")}</Link>
                    </li>
                    <li>
                      <Link to="/what-we-do">{t("footer.whatWeDo")}</Link>
                    </li>
                    <li>
                      <Link to="/about">{t("footer.aboutUs")}</Link>
                    </li>
                    <li>
                      <Link to="/resources/jobs">{t("footer.jobs")}</Link>
                    </li>
                    <li>
                      <Link to="/gallery-full">{t("footer.gallery")}</Link>
                    </li>
                  </ul>
                </div>
              </div>
              <div className="col-lg-2 col-sm-6">
                <div className="bussiness-time">
                  <h2>{t("footer.contactInfo")}</h2>
                  <ul>
                    <li className="">
                      <Link to="/contact">{t("footer.needHelp")}</Link>
                    </li>
                    <li>
                      <a
                        href="https://wa.me/93779752121"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {t("footer.whatsAppBusiness")}
                      </a>
                    </li>
                    <li>
                      <a
                        href="https://m.me/MissionMindOrg"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {t("footer.facebookMessenger")}
                      </a>
                    </li>
                    <li>
                      {t("footer.email")}:{" "}
                      <a href="mailto:info.missionmind@gmail.com">
                        info.missionmind@gmail.com
                      </a>
                    </li>
                  </ul>
                </div>
              </div>
              <div className="col-lg-4 col-sm-6">
                <div className="wedget-newsletter">
                  <h2>{t("footer.newsletter")}</h2>
                  <p>{t("footer.signUp")}</p>
                  <form onSubmit={handleNewsletterSubmit}>
                    <input
                      placeholder={t("footer.emailPlaceholder")}
                      type="email"
                      name="email"
                      autoComplete="off"
                      required
                      disabled={submitting}
                    />
                    <input
                      type="submit"
                      value={submitting ? "..." : t("footer.go")}
                      disabled={submitting}
                    />
                  </form>
                  <p>{t("footer.respectAdvice")}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="footer-bottom-sec">
          <div className="container position-relative">
            <div className="row">
              <div className="col-md-12">
                <div className="copy-right">
                  <p>
                    &copy; {new Date().getFullYear()}{" "}
                    <span>
                      <Link to="/">Mission Mind Organization (MMO),</Link>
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
                  <div className="footer-legal-links mt-2">
                    <Link to="/terms-of-use">{t("footer.termsOfUse")}</Link> |
                    <Link to="/privacy-policy">
                      {" "}
                      {t("footer.privacyPolicy")}
                    </Link>{" "}
                    |
                    <Link to="/cookies-settings">
                      {" "}
                      {t("footer.cookiesSettings")}
                    </Link>{" "}
                    |
                    <Link to="/ethics-compliance">
                      {" "}
                      {t("footer.ethicsCompliance")}
                    </Link>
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
