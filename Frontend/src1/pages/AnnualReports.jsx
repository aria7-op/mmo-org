import React from 'react';
import HeaderV1 from '../components/header/HeaderV1';
import Breadcrumb from '../components/breadcrumb/Breadcrumb';
import Footer from '../components/footer/Footer';
import SEOHead from '../components/seo/SEOHead';

const AnnualReports = () => {
    return (
        <>
            <SEOHead page="resources" customMeta={{
                title: "Annual Reports - Mission Mind Organization | Download MMO Annual Report PDF",
                description: "Download Mission Mind Organization's annual reports. Access MMO annual report PDF and learn about our impact in Afghanistan."
            }} />
            <HeaderV1 />
            <Breadcrumb pageTitle="Annual Reports" breadcrumb="annual-reports" pageName="/resources/annual-reports" />
            <div className="annual-reports-page-sec pt-120 pb-100">
                <div className="container">
                    <div className="row">
                        <div className="col-lg-12">
                            <h1>Annual Reports</h1>
                            <p>Download our annual reports to learn about our impact and achievements.</p>
                            {/* Annual reports content will be added here */}
                        </div>
                    </div>
                </div>
            </div>
            <Footer />
        </>
    );
};

export default AnnualReports;




