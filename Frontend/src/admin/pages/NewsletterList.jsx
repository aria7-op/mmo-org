import React, { useEffect, useState } from 'react';
import AdminLayout from '../layouts/AdminLayout';
import { useTranslation } from 'react-i18next';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { getNewsletterSubscribers, unsubscribeNewsletter } from '../../services/newsletter.service';
import { formatDate } from '../../utils/apiUtils';
import { showSuccessToast, showErrorToast } from '../../utils/errorHandler';

const NewsletterList = () => {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === 'dr' || i18n.language === 'ps';

  const [subs, setSubs] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [status, setStatus] = useState('active');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [processing, setProcessing] = useState(null);

  const fetchSubs = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('authToken');
      const result = await getNewsletterSubscribers({ page, limit, status }, token);
      setSubs(result.data || []);
      setPagination(result.pagination || null);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, limit, status]);

  const handleUnsubscribe = async (email) => {
    if (!window.confirm(t('admin.unsubscribeConfirm', 'Unsubscribe this email?'))) return;
    setProcessing(email);
    try {
      const token = localStorage.getItem('authToken');
      await unsubscribeNewsletter(email, token);
      showSuccessToast(t('admin.unsubscribed', 'Unsubscribed successfully'));
      fetchSubs();
    } catch (err) {
      showErrorToast(err.message || t('admin.unsubscribeFailed', 'Failed to unsubscribe'));
    } finally {
      setProcessing(null);
    }
  };

  return (
    <AdminLayout>
      <div className="admin-newsletter-list" style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', flexDirection: isRTL ? 'row-reverse' : 'row' }}>
          <h1 style={{ fontSize: '28px', color: '#2c3e50' }}>{t('admin.newsletterSubscribers', 'Newsletter Subscribers')}</h1>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexDirection: isRTL ? 'row-reverse' : 'row' }}>
            <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} style={{ padding: '8px 12px', borderRadius: '4px', border: '1px solid #ddd' }}>
              <option value="">{t('admin.allStatus', 'All Status')}</option>
              <option value="active">{t('admin.active', 'Active')}</option>
              <option value="unsubscribed">{t('admin.unsubscribed', 'Unsubscribed')}</option>
            </select>
            <select value={limit} onChange={(e) => { setLimit(Number(e.target.value)); setPage(1); }} style={{ padding: '8px 12px', borderRadius: '4px', border: '1px solid #ddd' }}>
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : error ? (
          <div style={{ padding: '15px', backgroundColor: '#fee', color: '#c33', borderRadius: '4px', marginBottom: '20px', textAlign: isRTL ? 'right' : 'left' }}>
            {t('admin.errorLoading', 'Error loading data')}: {error.message}
          </div>
        ) : (
          <div style={{ backgroundColor: '#fff', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ backgroundColor: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
                  <th style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left', fontWeight: '600' }}>{t('admin.email', 'Email')}</th>
                  <th style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left', fontWeight: '600' }}>{t('admin.status', 'Status')}</th>
                  <th style={{ padding: '12px', textAlign: isRTL ? 'right' : 'left', fontWeight: '600' }}>{t('admin.subscribedAt', 'Subscribed At')}</th>
                  <th style={{ padding: '12px', textAlign: 'center', fontWeight: '600' }}>{t('admin.actions', 'Actions')}</th>
                </tr>
              </thead>
              <tbody>
                {subs && subs.length > 0 ? subs.map((s, idx) => (
                  <tr key={s._id || s.email || idx} style={{ borderBottom: '1px solid #dee2e6' }}>
                    <td style={{ padding: '12px' }}>{s.email}</td>
                    <td style={{ padding: '12px' }}>
                      <span style={{ padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: '500', backgroundColor: s.status === 'active' ? '#d4edda' : '#f8d7da', color: s.status === 'active' ? '#155724' : '#721c24' }}>
                        {s.status}
                      </span>
                    </td>
                    <td style={{ padding: '12px' }}>{s.subscribedAt ? formatDate(s.subscribedAt) : ''}</td>
                    <td style={{ padding: '12px', textAlign: 'center' }}>
                      <button onClick={() => handleUnsubscribe(s.email)} disabled={processing === s.email || s.status !== 'active'} style={{ padding: '6px 12px', backgroundColor: processing === s.email ? '#95a5a6' : '#e74c3c', color: '#fff', border: 'none', borderRadius: '4px', cursor: processing === s.email ? 'not-allowed' : 'pointer', fontSize: '12px' }}>
                        {processing === s.email ? <i className="fas fa-spinner fa-spin"></i> : <i className="fas fa-user-slash"></i>}
                      </button>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="4" style={{ padding: '40px', textAlign: 'center', color: '#666' }}>
                      {t('admin.noSubscribers', 'No subscribers found')}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            {pagination && pagination.pages > 1 && (
              <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'center', gap: '10px', flexDirection: isRTL ? 'row-reverse' : 'row' }}>
                <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1} style={{ padding: '8px 16px', backgroundColor: page <= 1 ? '#ddd' : '#0f68bb', color: '#fff', border: 'none', borderRadius: '4px', cursor: page <= 1 ? 'not-allowed' : 'pointer' }}>
                  {t('admin.previous', 'Previous')}
                </button>
                <span style={{ padding: '8px 16px', display: 'flex', alignItems: 'center' }}>
                  {t('admin.page', 'Page')} {pagination.current || page} {t('admin.of', 'of')} {pagination.pages}
                </span>
                <button onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))} disabled={page >= (pagination.pages || 1)} style={{ padding: '8px 16px', backgroundColor: page >= (pagination.pages || 1) ? '#ddd' : '#0f68bb', color: '#fff', border: 'none', borderRadius: '4px', cursor: page >= (pagination.pages || 1) ? 'not-allowed' : 'pointer' }}>
                  {t('admin.next', 'Next')}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default NewsletterList;



