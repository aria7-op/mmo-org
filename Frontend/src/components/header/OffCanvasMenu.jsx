import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { IMAGE_BASE_URL, API_BASE_URL, API_ENDPOINTS } from '../../config/api.config';
import { getMenuConfig } from '../../config/menu.config';

const OffCanvasMenu = () => {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === 'dr' || i18n.language === 'ps';
  const location = useLocation();
  const [logoUrl, setLogoUrl] = useState(`${IMAGE_BASE_URL}/logo/logo.png`);
  const [loading, setLoading] = useState(true);

  // Build the same menu used on desktop
  const menu = getMenuConfig(t);

  // Track which parent menus are expanded
  const [openIndexes, setOpenIndexes] = useState({});
  const toggleIndex = (idx) => setOpenIndexes((prev) => ({ ...prev, [idx]: !prev[idx] }));

  const isActivePath = (path) => location.pathname === path;

  useEffect(() => {
    const fetchLogo = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.ABOUT}`);
        const data = await response.json();
        
        if (data.success && data.data?.logoUrl) {
          setLogoUrl(data.data.logoUrl);
        }
      } catch (error) {
        console.error('Error fetching logo:', error);
        // Keep default logo on error
      } finally {
        setLoading(false);
      }
    };

    fetchLogo();
  }, []);

  return (
    <>
      <Link
        className="offcanvas-btn"
        type="button"
        data-bs-toggle="offcanvas"
        data-bs-target="#offcanvasRight"
        aria-controls="offcanvasRight"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '44px',
          height: '44px',
          backgroundColor: '#0A4F9D',
          border: 'none',
          borderRadius: '8px',
          color: '#ffffff',
          textDecoration: 'none',
          transition: 'all 0.3s ease',
          cursor: 'pointer',
          boxShadow: '0 2px 8px rgba(10, 79, 157, 0.3)'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = '#0864d4';
          e.currentTarget.style.transform = 'scale(1.05)';
          e.currentTarget.style.boxShadow = '0 4px 12px rgba(10, 79, 157, 0.4)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = '#0A4F9D';
          e.currentTarget.style.transform = 'scale(1)';
          e.currentTarget.style.boxShadow = '0 2px 8px rgba(10, 79, 157, 0.3)';
        }}
      >
        <i className="fa-solid fa-bars" style={{ fontSize: '16px' }}></i>
      </Link>

      <div
        className={`offcanvas offcanvas-end ${isRTL ? 'rtl-direction' : ''}`}
        tabIndex="-1"
        id="offcanvasRight"
        aria-labelledby="offcanvasRightLabel"
        style={{ direction: isRTL ? 'rtl' : 'ltr' }}
      >
        <div className="offcanvas-header" style={{
          borderBottom: '1px solid #e9ecef',
          padding: '15px 20px',
          backgroundColor: '#fff',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <Link 
            to="/" 
            data-bs-dismiss="offcanvas"
            style={{
              textDecoration: 'none',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              flex: 1
            }}
          >
            <img 
              src={logoUrl} 
              alt={t('header.logoAlt', 'MMO Logo')} 
              style={{
                maxHeight: '40px',
                width: 'auto',
                objectFit: 'contain',
                transition: 'opacity 0.3s ease',
                opacity: loading ? 0.7 : 1
              }}
              onError={(e) => {
                // Fallback to default logo if API logo fails
                e.target.src = `${IMAGE_BASE_URL}/logo/logo.png`;
              }}
              onLoad={() => setLoading(false)}
            />
            <div style={{
              fontSize: '14px',
              color: '#0A4F9D',
              fontWeight: '600',
              lineHeight: '1.2',
              display: 'none' // Hide the MMO title
            }}>
              {t('header.organizationName', 'MMO')}
            </div>
          </Link>
          <button 
            type="button" 
            className="offcanvasClose" 
            data-bs-dismiss="offcanvas" 
            aria-label="Close"
            style={{
              background: '#0A4F9D',
              border: 'none',
              borderRadius: '50%',
              width: '36px',
              height: '36px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              flexShrink: 0,
              marginLeft: 'auto'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#0864d4';
              e.currentTarget.style.transform = 'scale(1.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#0A4F9D';
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            <i className="fa-solid fa-xmark" style={{ color: '#fff', fontSize: '14px' }}></i>
          </button>
        </div>
        <div className="offcanvas-body" style={{
          padding: '0',
          backgroundColor: '#f8f9fa'
        }}>
          <nav className="navbar">
            <div className="container-fluid">
              <div className="collapse navbar-collapse show" id="navbarSupportedContent">
                <ul className="navbar-nav me-auto mb-2 mb-lg-0 w-100" style={{
                  backgroundColor: '#fff',
                  borderRight: isRTL ? '1px solid #e9ecef' : 'none',
                  borderLeft: !isRTL ? '1px solid #e9ecef' : 'none'
                }}>
                  {menu.map((item, idx) => {
                    const hasChildren = item.children && item.children.length > 0;
                    const parentActive = isActivePath(item.path);

                    return (
                      <li key={item.path || idx} className={`nav-item ${hasChildren ? 'dropdown' : ''}`} style={{
                        borderBottom: '1px solid #f1f3f5'
                      }}>
                        {hasChildren ? (
                          <button
                            className="nav-link dropdown-toggle d-flex justify-content-between align-items-center w-100"
                            type="button"
                            onClick={() => toggleIndex(idx)}
                            aria-expanded={!!openIndexes[idx]}
                            style={{
                              padding: '15px 20px',
                              color: parentActive ? '#0A4F9D' : '#2d3436',
                              fontWeight: parentActive ? '600' : '500',
                              fontSize: '15px',
                              border: 'none',
                              background: 'none',
                              transition: 'all 0.3s ease',
                              backgroundColor: parentActive ? '#f8f9ff' : 'transparent'
                            }}
                            onMouseEnter={(e) => {
                              if (!parentActive) {
                                e.currentTarget.style.backgroundColor = '#f8f9fa';
                                e.currentTarget.style.color = '#0A4F9D';
                              }
                            }}
                            onMouseLeave={(e) => {
                              if (!parentActive) {
                                e.currentTarget.style.backgroundColor = 'transparent';
                                e.currentTarget.style.color = '#2d3436';
                              }
                            }}
                          >
                            <span className={parentActive ? 'active' : ''}>{item.label}</span>
                          </button>
                        ) : (
                          <Link
                            className={parentActive ? 'nav-link active' : 'nav-link'}
                            to={item.path}
                            data-bs-dismiss="offcanvas"
                            style={{
                              padding: '15px 20px',
                              color: parentActive ? '#0A4F9D' : '#2d3436',
                              fontWeight: parentActive ? '600' : '500',
                              fontSize: '15px',
                              transition: 'all 0.3s ease',
                              backgroundColor: parentActive ? '#f8f9ff' : 'transparent',
                              textDecoration: 'none'
                            }}
                            onMouseEnter={(e) => {
                              if (!parentActive) {
                                e.currentTarget.style.backgroundColor = '#f8f9fa';
                                e.currentTarget.style.color = '#0A4F9D';
                              }
                            }}
                            onMouseLeave={(e) => {
                              if (!parentActive) {
                                e.currentTarget.style.backgroundColor = 'transparent';
                                e.currentTarget.style.color = '#2d3436';
                              }
                            }}
                          >
                            {item.label}
                          </Link>
                        )}

                        {hasChildren && (
                          <ul
                            className={`dropdown-menu ${openIndexes[idx] ? 'show' : ''}`}
                            style={{
                              display: openIndexes[idx] ? 'block' : 'none',
                              border: 'none',
                              backgroundColor: '#f8f9fa',
                              boxShadow: 'inset 0 3px 6px rgba(0,0,0,0.05)',
                              padding: '0'
                            }}
                          >
                            {item.children.map((child, childIdx) => (
                              <li key={child.path} style={{
                                borderBottom: childIdx < item.children.length - 1 ? '1px solid #e9ecef' : 'none'
                              }}>
                                <Link
                                  className={isActivePath(child.path) ? 'dropdown-item active' : 'dropdown-item'}
                                  to={child.path}
                                  data-bs-dismiss="offcanvas"
                                  style={{
                                    padding: '12px 20px 12px 35px',
                                    color: isActivePath(child.path) ? '#0A4F9D' : '#495057',
                                    fontSize: '14px',
                                    fontWeight: isActivePath(child.path) ? '600' : '400',
                                    transition: 'all 0.3s ease',
                                    backgroundColor: isActivePath(child.path) ? '#e8f0fe' : 'transparent',
                                    textDecoration: 'none',
                                    borderLeft: isActivePath(child.path) ? '3px solid #0A4F9D' : '3px solid transparent'
                                  }}
                                  onMouseEnter={(e) => {
                                    if (!isActivePath(child.path)) {
                                      e.currentTarget.style.backgroundColor = '#e9ecef';
                                      e.currentTarget.style.color = '#0A4F9D';
                                      e.currentTarget.style.paddingLeft = '38px';
                                    }
                                  }}
                                  onMouseLeave={(e) => {
                                    if (!isActivePath(child.path)) {
                                      e.currentTarget.style.backgroundColor = 'transparent';
                                      e.currentTarget.style.color = '#495057';
                                      e.currentTarget.style.paddingLeft = '35px';
                                    }
                                  }}
                                >
                                  {child.label}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          </nav>
          
          {/* Mobile Menu Footer */}
          <div style={{
            padding: '20px',
            borderTop: '1px solid #e9ecef',
            backgroundColor: '#fff',
            marginTop: 'auto'
          }}>
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '15px'
            }}>
              {/* Contact Info */}
              <div style={{
                textAlign: 'center',
                padding: '15px',
                backgroundColor: '#f8f9fa',
                borderRadius: '8px'
              }}>
                <h6 style={{
                  margin: '0 0 10px 0',
                  color: '#0A4F9D',
                  fontSize: '14px',
                  fontWeight: '600'
                }}>
                  {t('common.contactInfo', 'Contact Info')}
                </h6>
                <Link 
                  to='/contact' 
                  data-bs-dismiss="offcanvas"
                  style={{
                    display: 'inline-block',
                    padding: '8px 16px',
                    backgroundColor: '#0A4F9D',
                    color: '#fff',
                    textDecoration: 'none',
                    borderRadius: '6px',
                    fontSize: '13px',
                    fontWeight: '500',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#0864d4';
                    e.currentTarget.style.transform = 'translateY(-1px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = '#0A4F9D';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  {t('navigation.quickLinks', 'Quick Links')}
                </Link>
              </div>
              
              {/* Quick Links */}
              <div style={{
                display: 'flex',
                justifyContent: 'center',
                gap: '15px',
                flexWrap: 'wrap'
              }}>
                <Link 
                  to='/donation' 
                  data-bs-dismiss="offcanvas"
                  style={{
                    padding: '6px 12px',
                    backgroundColor: '#f5b51e',
                    color: '#fff',
                    textDecoration: 'none',
                    borderRadius: '4px',
                    fontSize: '12px',
                    fontWeight: '600',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#f5a500';
                    e.currentTarget.style.transform = 'translateY(-1px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = '#f5b51e';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  {t('header.donate', 'Donate')}
                </Link>
                <Link 
                  to='/volunteer' 
                  data-bs-dismiss="offcanvas"
                  style={{
                    padding: '6px 12px',
                    backgroundColor: '#28a745',
                    color: '#fff',
                    textDecoration: 'none',
                    borderRadius: '4px',
                    fontSize: '12px',
                    fontWeight: '600',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = '#218838';
                    e.currentTarget.style.transform = 'translateY(-1px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = '#28a745';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  {t('header.volunteer', 'Volunteer')}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default OffCanvasMenu;
