import React from 'react';
import { useTranslation } from 'react-i18next';

const ProgramStayInAfghanistanContent = () => {
    const { t } = useTranslation();

    return (
        <div className="program-page-sec pt-120 pb-100">
            <div className="container">
                <div className="row">
                    <div className="col-lg-12">
                        <div className="program-content">
                            <h1>Stay In Afghanistan Program</h1>
                            <h2>Reintegration & Support Services</h2>
                            <p>
                                The Stay In Afghanistan program provides comprehensive support services for 
                                returnees, internally displaced persons (IDPs), and vulnerable populations 
                                seeking to rebuild their lives in Afghanistan. The program focuses on 
                                facilitating successful reintegration and providing essential support services.
                            </p>
                            
                            <h3>Program Objectives</h3>
                            <ul>
                                <li>Support successful reintegration of returnees and IDPs</li>
                                <li>Provide essential services and assistance</li>
                                <li>Facilitate access to housing and basic needs</li>
                                <li>Support access to education and healthcare</li>
                                <li>Promote social cohesion and community integration</li>
                            </ul>

                            <h3>Services Provided</h3>
                            <ul>
                                <li>Temporary shelter and housing support</li>
                                <li>Emergency assistance (food, non-food items)</li>
                                <li>Education and training opportunities</li>
                                <li>Healthcare referrals and support</li>
                                <li>Legal assistance and documentation support</li>
                                <li>Psychosocial support services</li>
                            </ul>

                            <h3>Program Reach</h3>
                            <p>
                                The Stay In Afghanistan program operates in multiple provinces across 
                                Afghanistan, providing critical support to thousands of families and 
                                individuals in need of reintegration assistance.
                            </p>

                            <h3>Partnerships</h3>
                            <p>
                                We work closely with UN agencies, government institutions, and other 
                                humanitarian organizations to coordinate support services and ensure 
                                comprehensive assistance for program beneficiaries.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProgramStayInAfghanistanContent;



