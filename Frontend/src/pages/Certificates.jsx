import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import HeaderV1 from "../components/header/HeaderV1";
import Breadcrumb from "../components/breadcrumb/Breadcrumb";
import Footer from "../components/footer/Footer";
import SEOHead from "../components/seo/SEOHead";
import { useTranslation } from "react-i18next";
import { IMAGE_BASE_URL } from "../config/api.config";

const Certificates = () => {
  const { t, i18n } = useTranslation();
  const isRTL = ["dr", "ps"].includes(i18n.language);
  const [page, setPage] = useState(1);
  const limit = 12;

  // Mock data for certificates - replace with actual API call when available
  const [certificates, setCertificates] = useState([
    {
      id: 1,
      title: { en: "Certificate of Excellence - Leadership Training", dr: "گواهی برتری - آموزش رهبری", ps: "د برتری سرتیفیکیت - د رهبري روزنه" },
      recipient: { en: "Ahmad Mohammad", dr: "احمد محمد", ps: "احمد محمد" },
      program: { en: "Leadership Development Program", dr: "برنامه توسعه رهبری", ps: "د رهبري پرمختی برنامه" },
      date: "2024-03-15",
      image: "/certificates/cert1.jpg",
      category: "leadership"
    },
    {
      id: 2,
      title: { en: "Certificate of Achievement - Vocational Training", dr: "گواهی دستاورد - آموزش فنی", ps: "د ترلاسه کړی سرتیفیکیت - حرفهوي روزنه" },
      recipient: { en: "Fatima Rahimi", dr: "فاطمه رحیمی", ps: "فاطمه رحیمي" },
      program: { en: "Vocational Skills Training", dr: "آموزش مهارت‌های فنی", ps: "حرفهوي مهارتونو روزنه" },
      date: "2024-02-28",
      image: "/certificates/cert2.jpg",
      category: "vocational"
    },
    {
      id: 3,
      title: { en: "Certificate of Completion - Health Workshop", dr: "گواهی اتمام - کارگاه بهداشت", ps: "د بشپړونې سرتیفیکیت - روغتيا کارګر" },
      recipient: { en: "Mohammad Karim", dr: "محمد کریم", ps: "محمد کریم" },
      program: { en: "Health & Hygiene Workshop", dr: "کارگاه بهداشت و سلامت", ps: "روغتيا او بهداشت کارګر" },
      date: "2024-01-20",
      image: "/certificates/cert3.jpg",
      category: "health"
    }
  ]);

  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const categories = [
    { value: 'all', label: { en: 'All Categories', dr: 'همه دسته‌بندی‌ها', ps: 'ټولې ک٫ګۍ' } },
    { value: 'leadership', label: { en: 'Leadership', dr: 'رهبری', ps: 'رهبري' } },
    { value: 'vocational', label: { en: 'Vocational Training', dr: 'آموزش فنی', ps: 'حرفهوي روزنه' } },
    { value: 'health', label: { en: 'Health', dr: 'بهداشت', ps: 'روغتيا' } },
    { value: 'education', label: { en: 'Education', dr: 'آموزش', ps: 'روزنه' } }
  ];

  // Filter certificates based on search and category
  const filteredCertificates = useMemo(() => {
    let filtered = certificates || [];
    const lang = i18n.language;
    const q = (search || '').toLowerCase();

    if (q) {
      filtered = filtered.filter(cert => {
        const title = cert.title?.[lang] || cert.title?.en || '';
        const recipient = cert.recipient?.[lang] || cert.recipient?.en || '';
        const program = cert.program?.[lang] || cert.program?.en || '';
        return title.toLowerCase().includes(q) || 
               recipient.toLowerCase().includes(q) || 
               program.toLowerCase().includes(q);
      });
    }

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(cert => cert.category === selectedCategory);
    }

    return filtered;
  }, [certificates, search, selectedCategory, i18n.language]);

  // Pagination
  const totalItems = filteredCertificates.length;
  const totalPages = Math.ceil(totalItems / limit);
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;
  const currentCertificates = filteredCertificates.slice(startIndex, endIndex);

  useEffect(() => {
    setPage(1);
  }, [search, selectedCategory]);

  const formatMultilingualContent = (content, lang) => {
    if (!content) return '';
    return content[lang] || content.en || content;
  };

  const getImageUrl = (imagePath) => {
    if (!imagePath) return '/placeholder-certificate.jpg';
    if (imagePath.startsWith('http')) return imagePath;
    return `${IMAGE_BASE_URL}${imagePath}`;
  };

  return (
    <>
      <SEOHead 
        title={t('certificates.pageTitle', 'Graduate Certificates')}
        description={t('certificates.pageDescription', 'View certificates awarded to graduates of MMO programs')}
      />
      <HeaderV1 />
      <Breadcrumb 
        breadcrumb={t('certificates.breadcrumb', 'Graduate Certificates')}
      />
      
      <div className="success-story-area pd-top-120 pd-bottom-120">
        <div className="container">
          <div className="row">
            <div className="col-lg-12">
              <div className="section-title text-center">
                <h2 className="title">{t('certificates.title', 'Graduate Certificates')}</h2>
                <p className="content">
                  {t('certificates.description', 'Certificates awarded to program graduates recognizing their achievements and skills')}
                </p>
              </div>
            </div>
          </div>

          {/* Search and Filter */}
          <div className="row mb-4">
            <div className="col-md-6">
              <div className="search-box">
                <input
                  type="text"
                  className="form-control"
                  placeholder={t('certificates.searchPlaceholder', 'Search certificates...')}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
            <div className="col-md-6">
              <div className="filter-box">
                <select
                  className="form-control"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                >
                  {categories.map(cat => (
                    <option key={cat.value} value={cat.value}>
                      {formatMultilingualContent(cat.label, i18n.language)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Certificates Grid */}
          <div className="row">
            {loading ? (
              <div className="col-12 text-center">
                <div className="spinner-border" role="status">
                  <span className="sr-only">Loading...</span>
                </div>
              </div>
            ) : currentCertificates.length > 0 ? (
              currentCertificates.map((cert) => (
                <div key={cert.id} className="col-lg-4 col-md-6 mb-4">
                  <div className="single-card">
                    <div className="thumb">
                      <img 
                        src={getImageUrl(cert.image)} 
                        alt={formatMultilingualContent(cert.title, i18n.language)}
                        style={{ width: '100%', height: '250px', objectFit: 'cover' }}
                      />
                    </div>
                    <div className="details">
                      <h4 className="title">
                        {formatMultilingualContent(cert.title, i18n.language)}
                      </h4>
                      <p className="recipient">
                        <strong>{t('certificates.recipient', 'Recipient')}:</strong> {formatMultilingualContent(cert.recipient, i18n.language)}
                      </p>
                      <p className="program">
                        <strong>{t('certificates.program', 'Program')}:</strong> {formatMultilingualContent(cert.program, i18n.language)}
                      </p>
                      <p className="date">
                        <strong>{t('certificates.date', 'Date')}:</strong> {new Date(cert.date).toLocaleDateString()}
                      </p>
                      <div className="btn-wrap">
                        <button className="btn btn-base">
                          {t('certificates.viewCertificate', 'View Certificate')}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-12 text-center">
                <p>{t('certificates.noResults', 'No certificates found matching your criteria.')}</p>
              </div>
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="row mt-5">
              <div className="col-12">
                <nav aria-label="Certificates pagination">
                  <ul className="pagination justify-content-center">
                    <li className={`page-item ${page === 1 ? 'disabled' : ''}`}>
                      <button 
                        className="page-link" 
                        onClick={() => setPage(page - 1)}
                        disabled={page === 1}
                      >
                        {t('common.previous', 'Previous')}
                      </button>
                    </li>
                    {[...Array(totalPages)].map((_, index) => (
                      <li key={index} className={`page-item ${page === index + 1 ? 'active' : ''}`}>
                        <button 
                          className="page-link" 
                          onClick={() => setPage(index + 1)}
                        >
                          {index + 1}
                        </button>
                      </li>
                    ))}
                    <li className={`page-item ${page === totalPages ? 'disabled' : ''}`}>
                      <button 
                        className="page-link" 
                        onClick={() => setPage(page + 1)}
                        disabled={page === totalPages}
                      >
                        {t('common.next', 'Next')}
                      </button>
                    </li>
                  </ul>
                </nav>
              </div>
            </div>
          )}
        </div>
      </div>
      
      <Footer />
    </>
  );
};

export default Certificates;
