import React from 'react';
import { HashLink as Link } from 'react-router-hash-link';

const TagsWidget = () => {
    return (
        <>
            <div className="widget-tag">
                <h1>keywoad</h1>
                <ul>
                    <li><Link to="#">homeless </Link></li>
                    <li><Link to="#">child</Link></li>
                    <li><Link to="#">citizens</Link></li>
                    <li><Link to="#">help</Link></li>
                    <li><Link to="#">child</Link></li>
                    <li><Link to="#">donation</Link></li>
                    <li><Link to="#">food</Link></li>
                    <li><Link to="#">health</Link></li>
                    <li><Link to="#">animal</Link></li>
                </ul>
            </div>
        </>
    );
};

export default TagsWidget;