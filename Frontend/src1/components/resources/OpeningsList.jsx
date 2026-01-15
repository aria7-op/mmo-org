import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getOpportunities } from '../../services/opportunities.service';
import { formatDate } from '../../utils/apiUtils';

const OpeningsList = ({ onSelectPosition }) => {
  const { t } = useTranslation();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await getOpportunities({ status: 'Published', limit: 50 });
        setItems(res.data || []);
      } catch (e) {
        setError(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return null;
  if (error) return null;
  if (!items.length) return null;

  return (
    <div className="openings-sec pt-60 pb-20">
      <div className="container">
        <div className="row">
          <div className="col-lg-10 mx-auto">
            <div className="sec-title mb-3">
              <h2>{t('jobs.currentOpenings', 'Current Openings')}</h2>
              <div className="border-shape"></div>
            </div>
            <div className="list-group">
              {items.map((op) => {
                const id = op._id || op.id;
                const title = op.title?.en || op.title || '-';
                const location = op.location || op.city || op.province || '';
                const deadline = op.deadline || op.closingDate || op.endDate;
                return (
                  <div className="list-group-item" key={id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                    <div>
                      <div style={{ fontWeight: 600 }}>{title}</div>
                      <div style={{ fontSize: 13, color: '#666' }}>
                        {location && <span style={{ marginRight: 10 }}><i className="fas fa-map-marker-alt"></i> {location}</span>}
                        {deadline && <span><i className="far fa-calendar"></i> {formatDate(deadline)}</span>}
                      </div>
                    </div>
                    <div>
                      <button className="btn btn-sm btn-primary" onClick={() => onSelectPosition && onSelectPosition(title)}>
                        {t('jobs.apply', 'Apply')}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OpeningsList;
