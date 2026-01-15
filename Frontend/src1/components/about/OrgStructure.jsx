import React from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { getOrgStructure } from '../../services/organizationProfile.service';
import { formatMultilingualContent } from '../../utils/apiUtils';

const OrgStructure = () => {
  const { t } = useTranslation();
  const { data, isLoading, error } = useQuery({
    queryKey: ['organizationProfile','structure'],
    queryFn: () => getOrgStructure(),
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
  });

  const payload = data?.data || data;
  const structureText = typeof payload === 'string' ? payload : formatMultilingualContent(payload?.structure);

  return (
    <div id="org-structure" className="org-structure-sec pt-80 pb-80">
      <div className="container">
        <div className="row">
          <div className="col-lg-12">
            <h2 className="mb-4">{t('about.orgStructure','Organizational Structure')}</h2>
            {isLoading ? (
              <p>{t('common.loading','Loading...')}</p>
            ) : error ? (
              <p style={{ color: 'red' }}>{error?.message || t('about.errorLoadingStructure','Failed to load structure')}</p>
            ) : (
              <p className="lead mb-5">{structureText || '—'}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrgStructure;

