import React from 'react';
import { useTranslation } from 'react-i18next';

const ProgramTAABANContent = () => {
    const { t } = useTranslation();

    return (
        <div className="program-page-sec pt-120 pb-100">
            <div className="container">
                <div className="row">
                    <div className="col-lg-12">
                        <div className="program-content">
                            <h1>TAABAN Program</h1>
                            <h2>Community Resilience & Livelihood Support</h2>
                            <p>
                                The TAABAN program focuses on building community resilience and supporting 
                                sustainable livelihoods in Afghanistan. Through this program, we work with 
                                local communities to develop income-generating activities and strengthen 
                                local economies.
                            </p>
                            
                            <h3>Program Objectives</h3>
                            <ul>
                                <li>Support sustainable livelihood opportunities</li>
                                <li>Build community resilience and capacity</li>
                                <li>Promote income-generating activities</li>
                                <li>Strengthen local economic systems</li>
                                <li>Support vulnerable families and individuals</li>
                            </ul>

                            <h3>Program Components</h3>
                            <ul>
                                <li>Vocational training programs</li>
                                <li>Small business development support</li>
                                <li>Agricultural and livestock support</li>
                                <li>Market linkage facilitation</li>
                                <li>Financial literacy training</li>
                            </ul>

                            <h3>Impact & Results</h3>
                            <p>
                                The TAABAN program has successfully supported hundreds of families across 
                                Afghanistan, helping them build sustainable livelihoods and improve their 
                                economic stability. Many beneficiaries have started small businesses or 
                                enhanced their existing income-generating activities.
                            </p>

                            <h3>Target Groups</h3>
                            <p>
                                The program primarily targets vulnerable families, women, youth, and 
                                individuals affected by economic hardship, displacement, or conflict 
                                in various provinces of Afghanistan.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProgramTAABANContent;



