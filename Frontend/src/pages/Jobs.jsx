import React from 'react';
import { useTranslation } from 'react-i18next';
import HeaderV1 from '../components/header/HeaderV1';
import Breadcrumb from '../components/breadcrumb/Breadcrumb';
import Footer from '../components/footer/Footer';
import SEOHead from '../components/seo/SEOHead';
import JobsForm from '../components/resources/JobsForm';
import OpeningsList from '../components/resources/OpeningsList';
import JobsApplicationModal from '../components/resources/JobsApplicationModal';

const Jobs = () => {
    const { t } = useTranslation();
    const [selectedPosition, setSelectedPosition] = React.useState('');
    const [showApply, setShowApply] = React.useState(false);

    const handleApply = (title) => {
        setSelectedPosition(title || '');
        setShowApply(true);
    };

    return (
        <>
            <SEOHead page="jobs" />
            <HeaderV1 />
            <Breadcrumb pageTitle={t('jobs.pageTitle', 'Job Vacancies')} breadcrumb={t('jobs.breadcrumb', 'jobs')} pageName="/resources/jobs" />
            <OpeningsList onSelectPosition={handleApply} />
            {/* Keep the general JobsForm for unsolicited applications, or we can remove if you prefer */}
            <JobsForm selectedPosition={selectedPosition} />
            <JobsApplicationModal open={showApply} onClose={() => setShowApply(false)} positionTitle={selectedPosition} />
            <Footer />
        </>
    );
};

export default Jobs;




