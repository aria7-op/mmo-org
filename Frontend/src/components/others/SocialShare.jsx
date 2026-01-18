import React from 'react';
import { HashLink as Link } from 'react-router-hash-link';

const SocialShare = () => {
    return (
        <>
            <ul style={{ 
                display: 'flex', 
                gap: '6px', 
                margin: 0, 
                padding: 0, 
                listStyle: 'none',
                alignItems: 'center'
            }}>
                {/* Facebook */}
                <li><Link to="https://www.facebook.com/share/1ATV8QX2td/" target='_blank' title="Facebook" style={{ 
                    display: 'inline-flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    width: '26px', 
                    height: '26px', 
                    borderRadius: '50%', 
                    background: '#1877f2', 
                    color: '#fff', 
                    fontSize: '12px', 
                    textDecoration: 'none',
                    transition: 'all 0.3s ease',
                    border: 'none',
                    boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                    opacity: 0.9
                }} onMouseOver={(e) => {
                    e.target.style.opacity = '1';
                    e.target.style.transform = 'translateY(-1px)';
                    e.target.style.boxShadow = '0 2px 4px rgba(0,0,0,0.15)';
                }} onMouseOut={(e) => {
                    e.target.style.opacity = '0.9';
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = '0 1px 2px rgba(0,0,0,0.1)';
                }}><i className="fab fa-facebook-f" style={{ margin: 0 }}></i></Link></li>
                
                {/* Instagram */}
                <li><Link to="https://www.instagram.com/missionmindorg" target='_blank' title="Instagram" style={{ 
                    display: 'inline-flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    width: '26px', 
                    height: '26px', 
                    borderRadius: '50%', 
                    background: 'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)', 
                    color: '#fff', 
                    fontSize: '12px', 
                    textDecoration: 'none',
                    transition: 'all 0.3s ease',
                    border: 'none',
                    boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                    opacity: 0.9
                }} onMouseOver={(e) => {
                    e.target.style.opacity = '1';
                    e.target.style.transform = 'translateY(-1px)';
                    e.target.style.boxShadow = '0 2px 4px rgba(0,0,0,0.15)';
                }} onMouseOut={(e) => {
                    e.target.style.opacity = '0.9';
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = '0 1px 2px rgba(0,0,0,0.1)';
                }}><i className="fab fa-instagram" style={{ margin: 0 }}></i></Link></li>
                
                {/* X (Twitter) */}
                <li><Link to="https://twitter.com/MissionMindOrg" target='_blank' title="X (Twitter)" style={{ 
                    display: 'inline-flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    width: '26px', 
                    height: '26px', 
                    borderRadius: '50%', 
                    background: '#000000', 
                    color: '#fff', 
                    fontSize: '12px', 
                    textDecoration: 'none',
                    transition: 'all 0.3s ease',
                    border: 'none',
                    boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                    opacity: 0.9
                }} onMouseOver={(e) => {
                    e.target.style.opacity = '1';
                    e.target.style.transform = 'translateY(-1px)';
                    e.target.style.boxShadow = '0 2px 4px rgba(0,0,0,0.15)';
                }} onMouseOut={(e) => {
                    e.target.style.opacity = '0.9';
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = '0 1px 2px rgba(0,0,0,0.1)';
                }}><i className="fab fa-x-twitter" style={{ margin: 0 }}></i></Link></li>
                
                {/* LinkedIn */}
                <li><Link to="https://www.linkedin.com/company/mission-mind-organization" target='_blank' title="LinkedIn" style={{ 
                    display: 'inline-flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    width: '26px', 
                    height: '26px', 
                    borderRadius: '50%', 
                    background: '#0077b5', 
                    color: '#fff', 
                    fontSize: '12px', 
                    textDecoration: 'none',
                    transition: 'all 0.3s ease',
                    border: 'none',
                    boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                    opacity: 0.9
                }} onMouseOver={(e) => {
                    e.target.style.opacity = '1';
                    e.target.style.transform = 'translateY(-1px)';
                    e.target.style.boxShadow = '0 2px 4px rgba(0,0,0,0.15)';
                }} onMouseOut={(e) => {
                    e.target.style.opacity = '0.9';
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = '0 1px 2px rgba(0,0,0,0.1)';
                }}><i className="fab fa-linkedin-in" style={{ margin: 0 }}></i></Link></li>
                
                {/* YouTube */}
                <li><Link to="https://www.youtube.com/@MissionMindOrganization" target='_blank' title="YouTube" style={{ 
                    display: 'inline-flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    width: '26px', 
                    height: '26px', 
                    borderRadius: '50%', 
                    background: '#FF0000', 
                    color: '#fff', 
                    fontSize: '12px', 
                    textDecoration: 'none',
                    transition: 'all 0.3s ease',
                    border: 'none',
                    boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                    opacity: 0.9
                }} onMouseOver={(e) => {
                    e.target.style.opacity = '1';
                    e.target.style.transform = 'translateY(-1px)';
                    e.target.style.boxShadow = '0 2px 4px rgba(0,0,0,0.15)';
                }} onMouseOut={(e) => {
                    e.target.style.opacity = '0.9';
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = '0 1px 2px rgba(0,0,0,0.1)';
                }}><i className="fab fa-youtube" style={{ margin: 0 }}></i></Link></li>
            </ul>
        </>
    );
};

export default SocialShare;