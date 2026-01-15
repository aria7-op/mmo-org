import React from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { getOrganizationProfile } from '../../services/organizationProfile.service';
import { formatMultilingualContent } from '../../utils/apiUtils';

const OrganizationProfile = () => {
  const { t, i18n } = useTranslation();
  const uiLang = i18n.language?.startsWith('dr') ? 'dr' : i18n.language?.startsWith('ps') ? 'ps' : 'en';
  const pickLang = (obj) => {
    return formatMultilingualContent(obj, uiLang);
  };

  const { data, isLoading: loading, error } = useQuery({
    queryKey: ['organizationProfile','main'],
    queryFn: () => getOrganizationProfile({ force: true }),
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
  });

  const payload = data?.data || data;
  const orgName = pickLang(payload?.organizationName) || '—';
  const profile = pickLang(payload?.profile) || '';
  const registeredWith = pickLang(payload?.registeredWith) || '—';
  const address = pickLang(payload?.address) || '—';
  const registrationNumber = payload?.registrationNumber || '—';
  const registrationDate = payload?.registrationDate ? new Date(payload.registrationDate).toLocaleDateString() : '—';

  return (
    <div id="organization-profile" className="org-profile-sec" style={{ 
      padding: '60px 0', 
      backgroundColor: '#ffffff',
      marginBottom: '40px'
    }}>
      <div className="container">
        <div className="row">
          <div className="col-lg-12">
            <div style={{ textAlign: 'center', marginBottom: '50px' }}>
              <h2 style={{ 
                color: '#1e293b', 
                fontWeight: '700',
                fontSize: '2.2rem',
                marginBottom: '15px'
              }}>{t('about.organizationProfile', 'Organization Profile')}</h2>
              <div style={{
                width: '80px',
                height: '4px',
                backgroundColor: '#0f68bb',
                margin: '0 auto',
                borderRadius: '2px'
              }}></div>
            </div>
            
            {loading ? (
              <div style={{ textAlign: 'center', padding: '60px 0' }}>
                <div style={{ 
                  width: '50px', 
                  height: '50px', 
                  border: '4px solid #f3f4f6', 
                  borderTop: '4px solid #0f68bb', 
                  borderRadius: '50%', 
                  animation: 'spin 1s linear infinite',
                  margin: '0 auto'
                }}></div>
                <style>{`@keyframes spin {0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); }}`}</style>
              </div>
            ) : error ? (
              <div style={{ 
                textAlign: 'center', 
                padding: '40px',
                backgroundColor: '#fef2f2',
                border: '1px solid #fecaca',
                borderRadius: '8px',
                color: '#dc2626'
              }}>
                {error?.message || t('about.errorLoadingOrganizationProfile', 'Failed to load organization profile')}
              </div>
            ) : (
              <div className="profile-content">
                {profile ? (
                  <div style={{ 
                    backgroundColor: '#f8fafc',
                    padding: '30px',
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    marginBottom: '40px',
                    textAlign: 'center'
                  }}>
                    <p style={{ 
                      color: '#475569', 
                      lineHeight: '1.7',
                      fontSize: '1.1rem',
                      margin: 0
                    }}>{profile}</p>
                  </div>
                ) : null}

                <div style={{ 
                  backgroundColor: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                }}>
                  <div style={{
                    backgroundColor: '#0f68bb',
                    color: '#ffffff',
                    padding: '20px 30px',
                    fontSize: '1.3rem',
                    fontWeight: '600'
                  }}>
                    {t('about.registrationDetails','Registration Details')}
                  </div>
                  <div style={{ padding: '30px' }}>
                    <div style={{ display: 'grid', gap: '20px' }}>
                      <div style={{ 
                        display: 'grid', 
                        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
                        gap: '20px' 
                      }}>
                        <div style={{ 
                          padding: '20px', 
                          backgroundColor: '#f8fafc', 
                          borderRadius: '8px',
                          border: '1px solid #e2e8f0'
                        }}>
                          <div style={{ 
                            fontSize: '0.9rem', 
                            color: '#64748b', 
                            marginBottom: '8px',
                            fontWeight: '500',
                            textTransform: 'uppercase',
                            letterSpacing: '0.5px'
                          }}>{t('about.organizationName','Organization Name')}</div>
                          <div style={{ 
                            fontSize: '1.1rem', 
                            color: '#1e293b', 
                            fontWeight: '600' 
                          }}>{orgName}</div>
                        </div>
                        
                        <div style={{ 
                          padding: '20px', 
                          backgroundColor: '#f8fafc', 
                          borderRadius: '8px',
                          border: '1px solid #e2e8f0'
                        }}>
                          <div style={{ 
                            fontSize: '0.9rem', 
                            color: '#64748b', 
                            marginBottom: '8px',
                            fontWeight: '500',
                            textTransform: 'uppercase',
                            letterSpacing: '0.5px'
                          }}>{t('about.registrationNumber','Registration Number')}</div>
                          <div style={{ 
                            fontSize: '1.1rem', 
                            color: '#1e293b', 
                            fontWeight: '600' 
                          }}>{registrationNumber}</div>
                        </div>
                        
                        <div style={{ 
                          padding: '20px', 
                          backgroundColor: '#f8fafc', 
                          borderRadius: '8px',
                          border: '1px solid #e2e8f0'
                        }}>
                          <div style={{ 
                            fontSize: '0.9rem', 
                            color: '#64748b', 
                            marginBottom: '8px',
                            fontWeight: '500',
                            textTransform: 'uppercase',
                            letterSpacing: '0.5px'
                          }}>{t('about.registrationDate','Registration Date')}</div>
                          <div style={{ 
                            fontSize: '1.1rem', 
                            color: '#1e293b', 
                            fontWeight: '600' 
                          }}>{registrationDate}</div>
                        </div>
                        
                        <div style={{ 
                          padding: '20px', 
                          backgroundColor: '#f8fafc', 
                          borderRadius: '8px',
                          border: '1px solid #e2e8f0'
                        }}>
                          <div style={{ 
                            fontSize: '0.9rem', 
                            color: '#64748b', 
                            marginBottom: '8px',
                            fontWeight: '500',
                            textTransform: 'uppercase',
                            letterSpacing: '0.5px'
                          }}>{t('about.registeredWith','Registered With')}</div>
                          <div style={{ 
                            fontSize: '1.1rem', 
                            color: '#1e293b', 
                            fontWeight: '600' 
                          }}>{registeredWith}</div>
                        </div>
                      </div>
                      
                      <div style={{ 
                        padding: '20px', 
                        backgroundColor: '#f8fafc', 
                        borderRadius: '8px',
                        border: '1px solid #e2e8f0'
                      }}>
                        <div style={{ 
                          fontSize: '0.9rem', 
                          color: '#64748b', 
                          marginBottom: '8px',
                          fontWeight: '500',
                          textTransform: 'uppercase',
                          letterSpacing: '0.5px'
                        }}>{t('about.address','Address')}</div>
                        <div style={{ 
                          fontSize: '1.1rem', 
                          color: '#1e293b', 
                          fontWeight: '600' 
                        }}>{address}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrganizationProfile;


