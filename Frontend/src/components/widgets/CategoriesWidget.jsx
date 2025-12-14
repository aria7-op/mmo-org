import React from 'react';
import { HashLink as Link } from 'react-router-hash-link';

const CategoriesWidget = () => {
    return (
        <>
            <div className="widget-archive">
                <h1>news categories</h1>
                <ul>
                    <li><Link to="#">homeless child<span>21</span></Link></li>
                    <li><Link to="#">clean water<span>31</span></Link></li>
                    <li><Link to="#">education help<span>41</span></Link></li>
                    <li><Link to="#">senior citizens<span>15</span></Link></li>
                    <li><Link to="#">back to school <span>20</span></Link></li>
                </ul>
            </div>
        </>
    );
};

export default CategoriesWidget;