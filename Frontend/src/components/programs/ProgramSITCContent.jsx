import React from 'react';
import { useTranslation } from 'react-i18next';
import { formatMultilingualContent } from '../../utils/apiUtils';
import { getImageUrlFromObject } from '../../utils/apiUtils';
import LoadingSpinner from '../common/LoadingSpinner';
import { useSingleProgram } from '../../hooks/usePrograms';

const ProgramSITCContent = () => {
    const { t, i18n } = useTranslation();
    const isRTL = i18n.language === 'dr' || i18n.language === 'ps';
    
    // TODO: Replace 'sitc-program-id' with actual SITC program ID from backend
    // For now, use static content but prepare for API integration
    const { program, loading } = useSingleProgram('sitc-program-id', false); // Set to true when ID is available

    // Use API data if available, otherwise fallback to translations
    const programData = program ? {
        title: formatMultilingualContent(program.name, i18n.language),
        subtitle: t('programs.sitc.subtitle'),
        description: formatMultilingualContent(program.description, i18n.language),
        objectives: program.objectives || [],
        impact: formatMultilingualContent(program.impact, i18n.language) || t('programs.sitc.impact.description'),
        beneficiaries: formatMultilingualContent(program.beneficiaries, i18n.language) || t('programs.sitc.targetBeneficiaries.description'),
        howToSupport: formatMultilingualContent(program.howToSupport, i18n.language) || t('programs.sitc.howToSupport.description'),
        image: getImageUrlFromObject(program.heroImage),
    } : {
        title: t('programs.sitc.pageTitle'),
        subtitle: t('programs.sitc.subtitle'),
        description: t('programs.sitc.description'),
        objectives: [
            t('programs.sitc.objectives.items.1'),
            t('programs.sitc.objectives.items.2'),
            t('programs.sitc.objectives.items.3'),
            t('programs.sitc.objectives.items.4'),
            t('programs.sitc.objectives.items.5'),
        ],
        impact: t('programs.sitc.impact.description'),
        beneficiaries: t('programs.sitc.targetBeneficiaries.description'),
        howToSupport: t('programs.sitc.howToSupport.description'),
        image: null,
    };

    if (loading) {
        return (
            <div className={`program-page-sec pt-120 pb-100 ${isRTL ? 'rtl-direction' : ''}`} style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
                <div className="container">
                    <LoadingSpinner />
                </div>
            </div>
        );
    }

    return (
        <div className={`program-page-sec pt-120 pb-100 ${isRTL ? 'rtl-direction' : ''}`} style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
            <div className="container">
                <div className="row">
                    <div className="col-lg-12">
                        <div className={`program-content ${isRTL ? 'rtl-direction' : ''}`}>
                            {programData.image && (
                                <div className="program-hero-image mb-4">
                                    <img src={programData.image} alt={programData.title} style={{ width: '100%', maxHeight: '400px', objectFit: 'cover', borderRadius: '8px' }} />
                                </div>
                            )}
                            <h1>{programData.title}</h1>
                            <h2>{programData.subtitle}</h2>
                            <p>{programData.description}</p>
                            
                            <h3>{t('programs.sitc.objectives.title')}</h3>
                            <ul>
                                {programData.objectives.map((objective, index) => (
                                    <li key={index}>{objective}</li>
                                ))}
                            </ul>

                            <h3>{t('programs.sitc.impact.title')}</h3>
                            <p>{programData.impact}</p>

                            <h3>{t('programs.sitc.targetBeneficiaries.title')}</h3>
                            <p>{programData.beneficiaries}</p>

                            <h3>{t('programs.sitc.howToSupport.title')}</h3>
                            <p>{programData.howToSupport}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProgramSITCContent;

