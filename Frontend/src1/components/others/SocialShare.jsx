import React from 'react';
import { HashLink as Link } from 'react-router-hash-link';

const SocialShare = () => {
    return (
        <>
            <ul style={{ 
                display: 'flex', 
                gap: '8px', 
                margin: 0, 
                padding: 0, 
                listStyle: 'none',
                alignItems: 'center'
            }}>
                <li><Link to="https://m.me/MissionMindOrg" target='_blank' title="Facebook Messenger" style={{ 
                    display: 'inline-flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    width: '32px', 
                    height: '32px', 
                    borderRadius: '50%', 
                    background: '#0084FF', 
                    color: '#fff', 
                    fontSize: '14px', 
                    textDecoration: 'none',
                    transition: 'all 0.3s ease',
                    border: 'none',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                    opacity: 0.9
                }} onMouseOver={(e) => {
                    e.target.style.opacity = '1';
                    e.target.style.transform = 'translateY(-2px)';
                    e.target.style.boxShadow = '0 4px 8px rgba(0,0,0,0.15)';
                }} onMouseOut={(e) => {
                    e.target.style.opacity = '0.9';
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
                }}><i className="fab fa-facebook-messenger" style={{ margin: 0 }}></i></Link></li>
                <li><Link to="http://facebook.com" target='_blank' style={{ 
                    display: 'inline-flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    width: '32px', 
                    height: '32px', 
                    borderRadius: '50%', 
                    background: '#1877f2', 
                    color: '#fff', 
                    fontSize: '14px', 
                    textDecoration: 'none',
                    transition: 'all 0.3s ease',
                    border: 'none',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                    opacity: 0.9
                }} onMouseOver={(e) => {
                    e.target.style.opacity = '1';
                    e.target.style.transform = 'translateY(-2px)';
                    e.target.style.boxShadow = '0 4px 8px rgba(0,0,0,0.15)';
                }} onMouseOut={(e) => {
                    e.target.style.opacity = '0.9';
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
                }}><i className="fab fa-facebook-f" style={{ margin: 0 }}></i></Link></li>
                <li><Link to="http://twitter.com" target='_blank' style={{ 
                    display: 'inline-flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    width: '32px', 
                    height: '32px', 
                    borderRadius: '50%', 
                    background: '#1da1f2', 
                    color: '#fff', 
                    fontSize: '14px', 
                    textDecoration: 'none',
                    transition: 'all 0.3s ease',
                    border: 'none',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                    opacity: 0.9
                }} onMouseOver={(e) => {
                    e.target.style.opacity = '1';
                    e.target.style.transform = 'translateY(-2px)';
                    e.target.style.boxShadow = '0 4px 8px rgba(0,0,0,0.15)';
                }} onMouseOut={(e) => {
                    e.target.style.opacity = '0.9';
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
                }}><i className="fab fa-twitter" style={{ margin: 0 }}></i></Link></li>
                <li><Link to="http://linkedin.com" target='_blank' style={{ 
                    display: 'inline-flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    width: '32px', 
                    height: '32px', 
                    borderRadius: '50%', 
                    background: '#0077b5', 
                    color: '#fff', 
                    fontSize: '14px', 
                    textDecoration: 'none',
                    transition: 'all 0.3s ease',
                    border: 'none',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                    opacity: 0.9
                }} onMouseOver={(e) => {
                    e.target.style.opacity = '1';
                    e.target.style.transform = 'translateY(-2px)';
                    e.target.style.boxShadow = '0 4px 8px rgba(0,0,0,0.15)';
                }} onMouseOut={(e) => {
                    e.target.style.opacity = '0.9';
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
                }}><i className="fab fa-linkedin-in" style={{ margin: 0 }}></i></Link></li>
            </ul>
        </>
    );
};

export default SocialShare;