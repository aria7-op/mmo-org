import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const ResourcesContent = () => {
    const { t } = useTranslation();

    const resourceCategories = [
        {
            title: 'News & Events',
            description: 'Stay updated with our latest news, events, and activities.',
            link: '/resources/news-events',
            icon: 'fa-newspaper'
        },
        {
            title: 'Reports & Publications',
            description: 'Access our annual reports, project reports, and publications.',
            link: '/resources/reports',
            icon: 'fa-file-alt'
        },
        {
            title: 'Annual Reports',
            description: 'Download our annual reports and learn about our impact.',
            link: '/resources/annual-reports',
            icon: 'fa-calendar-alt'
        },
        {
            title: 'Success Stories',
            description: 'Read inspiring success stories from our beneficiaries.',
            link: '/resources/success-stories',
            icon: 'fa-heart'
        },
        {
            title: 'Case Studies',
            description: 'Explore detailed case studies of our programs and impact.',
            link: '/resources/case-studies',
            icon: 'fa-book'
        },
        {
            title: 'Job Vacancies',
            description: 'View current job openings and apply for positions.',
            link: '/resources/jobs',
            icon: 'fa-briefcase'
        },
        {
            title: 'RFQs / RFPs',
            description: 'Access Requests for Quotations and Proposals.',
            link: '/resources/rfq-rfp',
            icon: 'fa-handshake'
        },
        {
            title: 'Policies',
            description: 'Review our organizational policies and procedures.',
            link: '/resources/policies',
            icon: 'fa-clipboard-list'
        }
    ];

    return (
        <div className="resources-page-sec pt-120 pb-100">
            <div className="container">
                <div className="row">
                    <div className="col-lg-12">
                        <div className="page-header mb-5">
                            <h1>Resources</h1>
                            <p className="lead">
                                Access our reports, publications, job opportunities, and other resources.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="row">
                    {resourceCategories.map((category, index) => (
                        <div key={index} className="col-lg-4 col-md-6 mb-4">
                            <div className="resource-card">
                                <div className="resource-icon">
                                    <i className={`fa ${category.icon}`}></i>
                                </div>
                                <h3>{category.title}</h3>
                                <p>{category.description}</p>
                                <Link to={category.link} className="btn btn-primary">
                                    View More <i className="fa fa-arrow-right ms-2"></i>
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default ResourcesContent;



