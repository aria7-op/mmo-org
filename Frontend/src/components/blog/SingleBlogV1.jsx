import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const SingleBlogV1 = ({ blog }) => {
    const { t, i18n } = useTranslation();
    const isRTL = i18n.language === 'dr' || i18n.language === 'ps';
    const { thumb, id, icon, comment, icon2, react } = blog;
    
    // Get translations for this specific blog post
    const title = t(`homepage.blog.posts.${id}.title`);
    const date = t(`homepage.blog.posts.${id}.date`);

    return (
        <>
            <div className={`item ${isRTL ? 'rtl-direction' : ''}`} style={{ direction: isRTL ? 'rtl' : 'ltr' }}>
                <img src={`img/blog/${thumb}`} alt={`${title} - Mission Mind Organization blog post Afghanistan`} />
                <div className="blog-hoverlay">
                    <div className="blog-meta">
                        <h4><Link to="/blog-details">{title}</Link></h4>
                        <ul>
                            <li><Link to="#">{date}</Link></li>
                            <li><Link to="#"><i className={icon}></i>{comment}</Link></li>
                            <li><Link to="#"><i className={icon2}></i>{react}</Link></li>
                        </ul>
                    </div>
                </div>
            </div>
        </>
    );
};

export default SingleBlogV1;