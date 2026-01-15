import React from 'react';
import { useTranslation } from 'react-i18next';
import HeaderV1 from '../components/header/HeaderV1';
import Breadcrumb from '../components/breadcrumb/Breadcrumb';
import Footer from '../components/footer/Footer';
import SEOHead from '../components/seo/SEOHead';
import JobsForm from '../components/resources/JobsForm';
import OpeningsList from '../components/resources/OpeningsList';

const Jobs = () => {
    const { t } = useTranslation();
    const [selectedPosition, setSelectedPosition] = React.useState('');
    return (
        <>
            <SEOHead page="jobs" />
            <HeaderV1 />
            <Breadcrumb pageTitle={t('jobs.pageTitle', 'Job Vacancies')} breadcrumb={t('jobs.breadcrumb', 'jobs')} pageName="/resources/jobs" />
            <OpeningsList onSelectPosition={setSelectedPosition} />
            <JobsForm selectedPosition={selectedPosition} />
            <Footer />
        </>
    );
};

export default Jobs;




